// ============================================================
// products-loader.js
// Carga los productos desde Firestore en tiempo real.
// Se ejecuta ANTES de que app.js pinte el catálogo (app.js espera
// el evento "products:ready").
//
// Cambios clave frente a la versión anterior:
//  - La consulta YA NO usa orderBy("orden") + orderBy("createdAt"):
//    Firestore descarta los documentos que no tienen esos campos
//    (p. ej. los creados por la migración antigua), y además esa
//    consulta exige un índice compuesto. Ahora se leen TODOS los
//    documentos y se ordenan aquí.
//  - Los productos con estado "Oculto" no se publican.
//  - Un fallo al guardar la caché (localStorage lleno) ya no impide
//    pintar el catálogo.
// ============================================================
import { db, collection, doc, onSnapshot, getDocsFromServer } from "./firebase-public.js?v=2";
import { isHiddenProduct, sortProducts } from "./products-model.js";

const REFRESH_BROADCAST_KEY = "fabiscake_sync_refresh";
const BROADCAST_CHANNEL_NAME = "fabiscake_products_sync";

let broadcastChannel = null;
try {
  broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
} catch (e) {
  console.warn("BroadcastChannel no soportado; se usa localStorage como respaldo");
}


const PROPORTIONAL_25_PRODUCTS = ["cangrejitos","pan dulce","pastisetas","pasteles rellenos","panes buffet","pastelito","bunuelos","croqueta","donas de chocolate","empanaditas","churros","palitroques","tequenos"];
function normalizeLoaderName(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}
function roundPackagePrice(amount, units) {
  return Math.round((Number(amount) * Number(units) / 25 + Number.EPSILON) * 100) / 100;
}

function mapDoc(docSnap) {
  const data = docSnap && typeof docSnap.data === "function" ? (docSnap.data() || {}) : {};
  const productName = typeof data.nombre === "string"
    ? data.nombre.trim()
    : (typeof data.name === "string" ? data.name.trim() : "");
  if (!productName) throw new Error("Documento sin nombre de producto");

  // Un elemento nulo o mal formado en presentaciones no debe detener
  // la carga de toda la colección.
  const rawPresentations = (Array.isArray(data.presentaciones) ? data.presentaciones : [])
    .filter(item => item && typeof item === "object" && !Array.isArray(item));
  const normalizedName = normalizeLoaderName(productName);
  const isProportional25 = PROPORTIONAL_25_PRODUCTS.some(label => normalizedName.includes(label));
  const hasRequiredSizes = [25,30,40].every(size => rawPresentations.some(item => Number(item.unidades) === size));
  const basePresentation = rawPresentations.find(item => Number(item.unidades) === 25);
  const basePriceRaw = basePresentation?.precio;
  const basePrice = basePriceRaw === "" || basePriceRaw === null || basePriceRaw === undefined ? NaN : Number(basePriceRaw);
  const baseCurrency = ["CUP","USD","EUR"].includes(basePresentation?.currency) ? basePresentation.currency : "CUP";

  const presentations = rawPresentations.map(item => {
    const units = Number(item.unidades);
    if (!Number.isInteger(units) || units <= 0) return null;
    const savedPrice = item.precio === null || item.precio === undefined || item.precio === "" ? null : Number(item.precio);
    const autoPrice = isProportional25 && hasRequiredSizes && (units === 30 || units === 40);
    const price = autoPrice
      ? (Number.isFinite(basePrice) && basePrice >= 0 ? roundPackagePrice(basePrice, units) : null)
      : (Number.isFinite(savedPrice) && savedPrice >= 0 ? savedPrice : null);
    return {
      units,
      title: typeof item.nombre === "string" && item.nombre.trim()
        ? item.nombre.trim()
        : productName + " (" + units + " unidades)",
      description: typeof item.descripcion === "string" ? item.descripcion.trim() : "",
      price,
      currency: autoPrice ? baseCurrency : (["CUP","USD","EUR"].includes(item.currency) ? item.currency : "CUP"),
      autoPrice
    };
  }).filter(Boolean);

  const imageCandidates = [data.imagenPrincipal, data.imagen, data.img, data.image];
  const mainImage = imageCandidates.find(value => typeof value === "string" && value.trim()) || "";
  const extraImages = Array.isArray(data.imagenes)
    ? data.imagenes.filter(value => typeof value === "string" && value.trim())
    : [];
  const category = Array.isArray(data.categoria)
    ? data.categoria.filter(value => typeof value === "string")
    : (typeof data.categoria === "string" && data.categoria.trim() ? data.categoria : "cakes");
  const createdSeconds = data.createdAt && typeof data.createdAt.seconds === "number"
    ? data.createdAt.seconds
    : null;

  return {
    row: String(docSnap.id),
    name: productName,
    desc: typeof data.descripcion === "string" ? data.descripcion : "",
    price: Number.isFinite(Number(data.precio)) ? Number(data.precio) : 0,
    currency: ["CUP","USD","EUR"].includes(data.currency) ? data.currency : "CUP",
    unit: typeof data.unidad === "string" ? data.unidad : "unidad",
    unit_label: typeof data.unidadEtiqueta === "string" ? data.unidadEtiqueta : null,
    img: mainImage,
    icon: typeof data.icono === "string" && data.icono ? data.icono : "🎂",
    cat: category,
    imagenes: extraImages,
    presentations,
    estado: typeof data.estado === "string" ? data.estado : "Disponible",
    stock: data.stock === null || data.stock === undefined || data.stock === "" || !Number.isFinite(Number(data.stock)) ? null : Math.max(0, Number(data.stock)),
    destacado: !!data.destacado,
    orden: typeof data.orden === "number" && Number.isFinite(data.orden) ? data.orden : null,
    _created: createdSeconds,
    _hidden: isHiddenProduct(data)
  };
}

function dispatchProductsReady(products, fromCache, source) {
  console.log(`Productos cargados desde ${source} (${products.length}).`);
  window.PRODUCTS = products;
  window.dispatchEvent(new CustomEvent("products:ready", { detail: { products, fromCache, source } }));
}

let productsUnsubscribe = null;
let productsRetryTimer = null;
let productsRetryDelay = 2000;

function scheduleProductsRetry(error) {
  if (productsRetryTimer) return;
  if (productsUnsubscribe) {
    try { productsUnsubscribe(); } catch (_) {}
    productsUnsubscribe = null;
  }
  const delay = productsRetryDelay;
  const code = String(error && error.code || "");
  productsRetryDelay = (code === "permission-denied" || code === "unauthenticated")
    ? 60000
    : Math.min(productsRetryDelay * 2, 30000);
  console.warn("Se reintentará conectar con Firestore en " + delay + " ms.", code || (error && error.message) || "");
  productsRetryTimer = setTimeout(() => {
    productsRetryTimer = null;
    startProductsListener();
  }, delay);
}

function handleProductsSnapshot(snapshot) {
  try {
    // Solo se aceptan datos confirmados por el servidor; la caché local
    // de Firestore nunca puede publicar precios en el catálogo.
    if (snapshot.metadata && snapshot.metadata.fromCache) return;

    const all = [];
    const invalidIds = [];
    snapshot.forEach(docSnap => {
      try {
        all.push(mapDoc(docSnap));
      } catch (error) {
        invalidIds.push(docSnap && docSnap.id ? docSnap.id : "(sin ID)");
        console.error("Se omitió un producto mal formado:", docSnap && docSnap.id, error);
      }
    });

    // Si todos los documentos son inválidos, informar el error sin usar datos antiguos.
    if (snapshot.size > 0 && all.length === 0 && invalidIds.length) {
      console.error("Firestore devolvió documentos, pero ninguno pudo convertirse en producto.", invalidIds);
      window.PRODUCTS = [];
      window.dispatchEvent(new CustomEvent("products:error", { detail: { error: "invalid-product-documents" } }));
      return;
    }

    const products = sortProducts(all.filter(product => !product._hidden));
    if (invalidIds.length) {
      console.warn("Catálogo cargado parcialmente. Documentos omitidos:", invalidIds);
    }
    productsRetryDelay = 2000;
    dispatchProductsReady(products, !!(snapshot.metadata && snapshot.metadata.fromCache),
      snapshot.metadata && snapshot.metadata.fromCache ? "cache" : "firestore");
  } catch (error) {
    console.error("Error procesando la respuesta de Firestore:", error);
    window.PRODUCTS = [];
    window.dispatchEvent(new CustomEvent("products:error", { detail: { error: error && (error.code || error.message) || "catalog-processing-error" } }));
    scheduleProductsRetry(error);
  }
}

function handleProductsError(error) {
  console.error("Error leyendo Firestore:", error && error.code, error && error.message);
  window.PRODUCTS = [];
  window.dispatchEvent(new CustomEvent("products:error", { detail: { error: error && (error.code || error.message) || "firestore-unavailable" } }));
  scheduleProductsRetry(error);
}

let productsStartPromise = null;

async function startProductsListener() {
  if (productsStartPromise) return productsStartPromise;

  productsStartPromise = (async () => {
    try {
      if (productsUnsubscribe) {
        try { productsUnsubscribe(); } catch (_) {}
        productsUnsubscribe = null;
      }

      // Primero exigir una lectura real del servidor. onSnapshot puede quedarse
      // entregando solo metadata.fromCache=true cuando el dispositivo no logra
      // alcanzar Firestore; en ese caso antes solo aparecía el mensaje genérico
      // del watchdog y no se conocía el error que impedía abrir el catálogo.
      let timeoutId = null;
      let serverSnapshot;
      try {
        serverSnapshot = await Promise.race([
          getDocsFromServer(collection(db, "products")),
          new Promise((_, reject) => {
            timeoutId = setTimeout(() => {
              const error = new Error("Firestore no respondió a la lectura inicial en 10 segundos.");
              error.code = "server-read-timeout";
              reject(error);
            }, 10000);
          })
        ]);
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      handleProductsSnapshot(serverSnapshot);

      // Tras confirmar el catálogo inicial, mantener la actualización en tiempo real.
      productsUnsubscribe = onSnapshot(
        collection(db, "products"),
        { includeMetadataChanges: true },
        handleProductsSnapshot,
        handleProductsError
      );
    } catch (error) {
      handleProductsError(error);
    }
  })();

  try {
    await productsStartPromise;
  } finally {
    productsStartPromise = null;
  }
}

startProductsListener();

// ============================================================
// SINCRONIZACIÓN ENTRE PESTAÑAS (se conserva)
// ============================================================
function reloadFromCache() {
  // Una señal entre pestañas nunca contiene datos de catálogo: solicitar
  // una nueva lectura al servidor sin reutilizar precios locales.
  startProductsListener();
}

if (broadcastChannel) {
  broadcastChannel.addEventListener("message", (event) => {
    if ((event.data || {}).type === "PRODUCTS_REFRESH") reloadFromCache("broadcast");
  });
}

window.addEventListener("storage", (event) => {
  if (event.key === REFRESH_BROADCAST_KEY) reloadFromCache("localStorage-event");
});

window.fabiscakeBroadcastRefresh = function () {
  if (broadcastChannel) {
    broadcastChannel.postMessage({ type: "PRODUCTS_REFRESH", ts: Date.now(), source: "admin" });
  }
  try {
    localStorage.setItem(REFRESH_BROADCAST_KEY, JSON.stringify({ ts: Date.now() }));
  } catch (_) {}
};


// Configuración pública de moneda: conserva tasas y moneda predeterminada para productos nuevos.
onSnapshot(doc(db, "settings", "currency"), { includeMetadataChanges: true }, (snapshot) => {
  if (snapshot.metadata && snapshot.metadata.fromCache) return;
  const settings = snapshot.exists() ? snapshot.data() : { displayCurrency: "CUP", usdRate: 0, eurRate: 0 };
  window.dispatchEvent(new CustomEvent("currency:ready", { detail: settings }));
}, (error) => {
  console.error("No se pudo confirmar la configuración de moneda desde Firebase.", error);
  window.dispatchEvent(new CustomEvent("currency:error", { detail: { error: error && error.code || "currency-unavailable" } }));
});
