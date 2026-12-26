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
import { db, collection, doc, onSnapshot } from "./firebase-public.js";
import { isHiddenProduct, sortProducts } from "./products-model.js";

const CACHE_KEY = "fabiscake_products_cache_v9"; // Nueva caché: precios proporcionales recalculados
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

// La caché es opcional: si no cabe en localStorage (las fotos van
// incrustadas en base64) se guarda sin fotos, y si tampoco cabe, se omite.
function saveCache(products) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(products));
    return;
  } catch (_) {}
  try {
    const slim = products.map((p) => ({ ...p, img: /^data:/.test(p.img) ? "" : p.img, imagenes: [] }));
    localStorage.setItem(CACHE_KEY, JSON.stringify(slim));
  } catch (_) {
    console.warn("No se pudo guardar la caché local (almacenamiento lleno).");
  }
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const list = raw ? JSON.parse(raw) : null;
    return Array.isArray(list) && list.length ? list : null;
  } catch (_) {
    return null;
  }
}


try {
  const obsoleteKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("fabiscake_products_cache_") && key !== CACHE_KEY) obsoleteKeys.push(key);
  }
  obsoleteKeys.forEach(key => localStorage.removeItem(key));
} catch (_) {}

function useCachedProducts(source = "cache") {
  const cached = readCache();
  if (!cached || !cached.length) return false;
  dispatchProductsReady(cached, true, source);
  return true;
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
    // Firestore puede emitir primero una instantánea local vacía antes de
    // completar la lectura del servidor. No reemplazar con ella el catálogo guardado.
    if (snapshot.metadata && snapshot.metadata.fromCache && snapshot.empty) {
      useCachedProducts("cache");
      return;
    }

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

    // Si todos los documentos son inválidos, conservar la última copia útil.
    if (snapshot.size > 0 && all.length === 0 && invalidIds.length) {
      console.error("Firestore devolvió documentos, pero ninguno pudo convertirse en producto.", invalidIds);
      if (!useCachedProducts("cache")) {
        window.dispatchEvent(new CustomEvent("products:error", {
          detail: { error: "invalid-product-documents" }
        }));
      }
      return;
    }

    const products = sortProducts(all.filter(product => !product._hidden));
    if (invalidIds.length) {
      console.warn("Catálogo cargado parcialmente. Documentos omitidos:", invalidIds);
    }
    saveCache(products);
    productsRetryDelay = 2000;
    dispatchProductsReady(products, !!(snapshot.metadata && snapshot.metadata.fromCache),
      snapshot.metadata && snapshot.metadata.fromCache ? "cache" : "firestore");
  } catch (error) {
    console.error("Error procesando la respuesta de Firestore:", error);
    if (!useCachedProducts("cache")) {
      window.dispatchEvent(new CustomEvent("products:error", {
        detail: { error: error && (error.code || error.message) || "catalog-processing-error" }
      }));
    }
    scheduleProductsRetry(error);
  }
}

function handleProductsError(error) {
  console.error("Error leyendo Firestore:", error && error.code, error && error.message);
  if (!useCachedProducts("cache")) {
    window.dispatchEvent(new CustomEvent("products:error", {
      detail: { error: error && (error.code || error.message) || "firestore-unavailable" }
    }));
  }
  scheduleProductsRetry(error);
}

// Mostrar la última copia local inmediatamente mientras Firestore conecta.
// Firestore sigue siendo la fuente principal y sustituirá la caché al responder.
useCachedProducts("cache");

function startProductsListener() {
  try {
    if (productsUnsubscribe) {
      try { productsUnsubscribe(); } catch (_) {}
      productsUnsubscribe = null;
    }
    productsUnsubscribe = onSnapshot(
      collection(db, "products"),
      handleProductsSnapshot,
      handleProductsError
    );
  } catch (error) {
    handleProductsError(error);
  }
}

startProductsListener();

// ============================================================
// SINCRONIZACIÓN ENTRE PESTAÑAS (se conserva)
// ============================================================
function reloadFromCache(source) {
  const cached = readCache();
  if (cached) dispatchProductsReady(cached, true, source);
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
onSnapshot(doc(db, "settings", "currency"), (snapshot) => {
  const settings = snapshot.exists() ? snapshot.data() : { displayCurrency: "CUP", usdRate: 0, eurRate: 0 };
  window.dispatchEvent(new CustomEvent("currency:ready", { detail: settings }));
}, (error) => console.warn("No se pudo leer la configuración de moneda; se mantiene CUP.", error));
