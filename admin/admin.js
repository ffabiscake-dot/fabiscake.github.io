// ============================================================
// admin.js — Panel de administración de Fabi's Cake
// ============================================================
import { ADMIN_EMAIL } from "../js/firebase-config.js";
import {
  auth, db,
  onAuthStateChanged, signInWithEmailAndPassword, signOut,
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, orderBy, onSnapshot, serverTimestamp, getDoc, setDoc
} from "../js/firebase-init.js";
import { sortProducts, isHiddenProduct } from "../js/products-model.js";

const $ = (id) => document.getElementById(id);

const loginScreen = $("login-screen");
const loginForm = $("login-form");
const loginError = $("login-error");
const adminApp = $("admin-app");

const productGrid = $("product-grid");
const searchInput = $("search-input");
const categoryFilter = $("category-filter");
const loadingIndicator = $("loading-indicator");
const emptyState = $("empty-state");

const productModal = $("product-modal");
const productForm = $("product-form");
const modalTitle = $("modal-title");
const deleteProductBtn = $("delete-product-btn");

const confirmModal = $("confirm-modal");
const cropModal = $("crop-modal");

let allProducts = [];
let currentMainImageBlob = null;
let currentExtraImageBlobs = [];
let existingMainImageUrl = "";
let existingExtraUrls = [];
let pendingDeleteId = null;
let cropCallback = null;


const PRESENTATION_PACK_25 = ["cangrejitos","pan dulce","pastisetas","pasteles rellenos","panes buffet","pastelito","bunuelos","croqueta","donas de chocolate","empanaditas","churros","palitroques","tequenos"];
function normalizeAdminProductName(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

function buildPresentationTitle(productName, units) {
  const original = String(productName || "").trim();
  const volumeMatch = original.match(/(?:\(\s*\d+\s*[x×]\s*)?(\d+)\s*ml\s*\)?/i);
  const baseName = original.replace(/\s*\(\s*\d+\s*[x×].*?\)\s*$/i, "").trim();
  return volumeMatch ? `${baseName} · ${units} unidades de ${volumeMatch[1]} ml` : `${baseName} · ${units} unidades`;
}

function suggestedPresentations(product) {
  const originalName = String(product?.nombre || "").trim();
  const normalized = normalizeAdminProductName(originalName);
  let sizes = [], kind = "food";
  const legacyMatch = originalName.match(/\(\s*(\d+)\s*[x×]/i);
  const legacySize = legacyMatch ? Number(legacyMatch[1]) : 0;
  if (normalized.includes("cerveza") && normalized.includes("cristal")) { sizes=[6,12,legacySize || 20]; kind="beer"; }
  else if (normalized.includes("refresco") && normalized.includes("naranja")) { sizes=[6,12,legacySize || 20]; kind="drink"; }
  else if (PRESENTATION_PACK_25.some(name => normalized === name || normalized.includes(name))) sizes=[25,30,40];
  if (!sizes.length) return [];
  return [...new Set(sizes)].map(units => ({
    unidades:units,
    nombre:kind==="beer" || kind==="drink" ? buildPresentationTitle(originalName, units) : `${originalName} · ${units} unidades`,
    descripcion:"",
    precio:legacySize===units && Number.isFinite(Number(product?.precio)) ? Number(product.precio) : null,
    currency:["CUP","USD","EUR"].includes(product?.currency) ? product.currency : "CUP",
    tituloAutomatico:true
  }));
}

function isProportional25Product() {
  const name = normalizeAdminProductName($("f-nombre").value);
  return PRESENTATION_PACK_25.some(item => name.includes(item));
}
function roundPresentationPrice(amount, units) {
  return Math.round((Number(amount) * Number(units) / 25 + Number.EPSILON) * 100) / 100;
}
function updateAutoPresentationPrices() {
  const rows = [...$("presentations-list").querySelectorAll(".presentation-admin-row")];
  const baseRow = isProportional25Product()
    ? rows.find(row => Number(row.querySelector("[data-pres-units]").value) === 25)
    : null;
  const basePriceInput = baseRow?.querySelector("[data-pres-price]");
  const baseCurrency = baseRow?.querySelector("[data-pres-currency]")?.value || "CUP";
  const basePriceText = basePriceInput?.value.trim() || "";
  const basePrice = basePriceText === "" ? NaN : Number(basePriceText);

  rows.forEach(row => {
    const units = Number(row.querySelector("[data-pres-units]").value);
    const priceInput = row.querySelector("[data-pres-price]");
    const currencyInput = row.querySelector("[data-pres-currency]");
    const note = row.querySelector("[data-pres-price-note]");
    const automatic = !!baseRow && (units === 30 || units === 40);
    const wasAutomatic = priceInput.dataset.autoCalculated === "true";
    if (wasAutomatic && !automatic) { priceInput.value = ""; priceInput.dataset.autoCalculated = "false"; }
    priceInput.readOnly = automatic;
    priceInput.classList.toggle("is-auto-price", automatic);
    currencyInput.disabled = automatic;
    if (note) {
      note.textContent = automatic
        ? "Calculado automáticamente desde 25 unidades"
        : (baseRow && units === 25 ? "Precio base para calcular 30 y 40 unidades" : "");
    }

    if (automatic) {
      currencyInput.value = baseCurrency;
      priceInput.value = Number.isFinite(basePrice) && basePrice >= 0
        ? roundPresentationPrice(basePrice, units).toFixed(2)
        : "";
      priceInput.dataset.autoCalculated = "true";
    }
  });
}

function addPresentationRow(presentation = {}) {
  const row = document.createElement("div");
  row.className = "presentation-admin-row";
  row.innerHTML = `
    <label class="pres-units-field">Unidades<input class="input" type="number" min="1" step="1" data-pres-units placeholder="6, 12, 20..."></label>
    <label class="pres-title-field">Título que verá el cliente<input class="input" type="text" maxlength="140" data-pres-name placeholder="Ej. Cerveza Cristal · 6 unidades de 250 ml"></label>
    <label class="pres-price-field">Precio del paquete<input class="input" type="number" min="0" step="0.01" data-pres-price placeholder="Ej. 8.00"><small data-pres-price-note></small></label>
    <label class="pres-currency-field">Moneda<select class="input" data-pres-currency><option value="CUP">CUP</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label>
    <label class="pres-description-field">Descripción adicional (opcional)<input class="input" type="text" maxlength="220" data-pres-description placeholder="Ej. Latas de 250 ml"></label>
    <button type="button" class="btn btn-danger btn-sm pres-remove" data-pres-remove aria-label="Eliminar presentación">Eliminar</button>`;
  const unitsInput = row.querySelector("[data-pres-units]");
  const titleInput = row.querySelector("[data-pres-name]");
  const priceInput = row.querySelector("[data-pres-price]");
  const currencyInput = row.querySelector("[data-pres-currency]");
  unitsInput.value = presentation.unidades ?? "";
  titleInput.value = presentation.nombre || "";
  titleInput.dataset.autoTitle = presentation.tituloAutomatico === true ? "true" : "false";
  priceInput.value = presentation.precio == null ? "" : presentation.precio;
  currencyInput.value = ["CUP","USD","EUR"].includes(presentation.currency) ? presentation.currency : "CUP";
  row.querySelector("[data-pres-description]").value = presentation.descripcion || "";
  unitsInput.addEventListener("input", () => {
    if (titleInput.dataset.autoTitle === "true" && unitsInput.value) titleInput.value = buildPresentationTitle($("f-nombre").value, Number(unitsInput.value));
    updateAutoPresentationPrices();
  });
  titleInput.addEventListener("input", () => { titleInput.dataset.autoTitle = "false"; });
  priceInput.addEventListener("input", updateAutoPresentationPrices);
  currencyInput.addEventListener("change", updateAutoPresentationPrices);
  row.querySelector("[data-pres-remove]").addEventListener("click", () => { row.remove(); updatePresentationsEmptyState(); updateAutoPresentationPrices(); });
  $("presentations-list").appendChild(row);
  updatePresentationsEmptyState();
  updateAutoPresentationPrices();
}
function renderPresentationRows(rows = []) {
  $("presentations-list").replaceChildren();
  rows.forEach(addPresentationRow);
  updatePresentationsEmptyState();
  updateAutoPresentationPrices();
}

function updatePresentationsEmptyState() {
  $("presentations-empty").hidden = $("presentations-list").children.length > 0;
}
function collectPresentations() {
  updateAutoPresentationPrices();
  const rows = [...$("presentations-list").querySelectorAll(".presentation-admin-row")];
  const result = [], usedSizes = new Set();
  const proportional = isProportional25Product();
  const baseRow = proportional
    ? rows.find(row => Number(row.querySelector("[data-pres-units]").value) === 25)
    : null;
  const basePriceText = baseRow?.querySelector("[data-pres-price]")?.value.trim() || "";
  const basePrice = basePriceText === "" ? NaN : Number(basePriceText);
  const baseCurrency = baseRow?.querySelector("[data-pres-currency]")?.value || "CUP";

  for (const row of rows) {
    const unitsRaw = row.querySelector("[data-pres-units]").value.trim();
    const name = row.querySelector("[data-pres-name]").value.trim();
    const priceRaw = row.querySelector("[data-pres-price]").value.trim();
    const currencyInput = row.querySelector("[data-pres-currency]");
    const description = row.querySelector("[data-pres-description]").value.trim();
    if (!unitsRaw && !name && !priceRaw && !description) continue;
    const units = Number(unitsRaw);
    if (!Number.isInteger(units) || units <= 0) throw new Error("Cada presentación debe tener una cantidad entera de unidades mayor que cero.");
    if (!name) throw new Error("Escribe el nombre que verá el cliente para cada presentación.");
    if (usedSizes.has(units)) throw new Error("No repitas la cantidad de unidades en las presentaciones.");
    usedSizes.add(units);

    const automatic = !!baseRow && (units === 30 || units === 40);
    let price = null;
    if (automatic) {
      if (Number.isFinite(basePrice) && basePrice >= 0) price = roundPresentationPrice(basePrice, units);
    } else if (priceRaw !== "") {
      price = Number(priceRaw);
      if (!Number.isFinite(price) || price < 0) throw new Error("El precio de cada presentación debe ser un número válido mayor o igual que cero.");
    }
    result.push({
      unidades: units,
      nombre: name,
      descripcion: description,
      precio: price,
      currency: automatic ? baseCurrency : currencyInput.value,
      precioAutomatico: automatic,
      precioBaseUnidades: automatic ? 25 : null
    });
  }
  return result.sort((a,b) => a.unidades - b.unidades);
}


function triggerCatalogRefresh() {
  try {
    if (window.fabiscakeBroadcastRefresh) {
      window.fabiscakeBroadcastRefresh();
    }
  } catch (_) {}
}

onAuthStateChanged(auth, (user) => {
  if (user && user.email === ADMIN_EMAIL) {
    loginScreen.hidden = true;
    adminApp.hidden = false;
    listenToProducts();
    loadCurrencyConfig();
  } else {
    if (user) signOut(auth);
    adminApp.hidden = true;
    loginScreen.hidden = false;
  }
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.hidden = true;
  const email = $("login-email").value.trim();
  const pass = $("login-pass").value;
  const btn = $("login-btn");
  btn.disabled = true;
  btn.textContent = "Entrando...";
  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    loginError.textContent = "Correo o contraseña incorrectos.";
    loginError.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Iniciar sesión";
  }
});

$("logout-btn").addEventListener("click", () => signOut(auth));

let currencyConfig = { displayCurrency: "CUP", usdRate: 0, eurRate: 0 };
const CURRENCY_DOC = doc(db, "settings", "currency");

async function loadCurrencyConfig() {
  try {
    const snap = await getDoc(CURRENCY_DOC);
    if (snap.exists()) currencyConfig = { ...currencyConfig, ...snap.data() };
    $("currency-display").value = currencyConfig.displayCurrency || "CUP";
    $("currency-usd-rate").value = currencyConfig.usdRate || "";
    $("currency-eur-rate").value = currencyConfig.eurRate || "";
    updateCurrencyPreview();
  } catch (err) { showToast("No se pudo cargar la configuración de moneda: " + err.message, "error"); }
}

function convertCurrencyAmount(amount, from, to, usdRate, eurRate) {
  const cupValue = from === "CUP" ? amount : from === "USD" ? amount * usdRate : amount * eurRate;
  return to === "CUP" ? cupValue : to === "USD" ? cupValue / usdRate : cupValue / eurRate;
}

function updateCurrencyPreview() {
  const amount = Number($("convert-amount").value);
  const from = $("convert-from").value;
  const to = $("convert-to").value;
  const usd = Number($("currency-usd-rate").value);
  const eur = Number($("currency-eur-rate").value);
  const output = $("convert-result");
  if (!Number.isFinite(amount) || amount < 0) { output.textContent = "Introduce un importe válido."; return; }
  if ((from === "USD" && !(usd > 0)) || (from === "EUR" && !(eur > 0)) || (to === "USD" && !(usd > 0)) || (to === "EUR" && !(eur > 0))) { output.textContent = "Introduce la tasa necesaria para las monedas seleccionadas."; return; }
  const converted = convertCurrencyAmount(amount, from, to, usd, eur);
  output.textContent = Number.isFinite(converted) ? amount.toLocaleString("es", { maximumFractionDigits: 2 }) + " " + from + " = " + converted.toLocaleString("es", { maximumFractionDigits: 2 }) + " " + to : "No se pudo realizar la conversión.";
}

["convert-amount", "convert-from", "convert-to", "currency-usd-rate", "currency-eur-rate"].forEach(id => $(id).addEventListener("input", updateCurrencyPreview));
$("currency-display").addEventListener("change", updateCurrencyPreview);
$("currency-save").addEventListener("click", async () => {
  const displayCurrency = $("currency-display").value;
  const usdRate = Number($("currency-usd-rate").value);
  const eurRate = Number($("currency-eur-rate").value);
  if ((displayCurrency === "USD" && !(usdRate > 0)) || (displayCurrency === "EUR" && !(eurRate > 0))) { showToast("Introduce una tasa mayor que cero para la moneda seleccionada.", "error"); return; }
  if (($("currency-usd-rate").value && !(usdRate > 0)) || ($("currency-eur-rate").value && !(eurRate > 0))) { showToast("Las tasas deben ser números mayores que cero.", "error"); return; }
  const btn = $("currency-save"); btn.disabled = true; btn.textContent = "Guardando...";
  try {
    currencyConfig = { displayCurrency, usdRate, eurRate, updatedAt: serverTimestamp() };
    await setDoc(CURRENCY_DOC, currencyConfig, { merge: true });
    showToast("Configuración de moneda guardada ✔", "success");
  } catch (err) { showToast("Error guardando moneda: " + err.message, "error"); }
  finally { btn.disabled = false; btn.textContent = "Guardar configuración"; }
});

let unsubscribeProducts = null;

function listenToProducts() {
  if (unsubscribeProducts) unsubscribeProducts();
  loadingIndicator.hidden = false;
  // Se leen TODOS los documentos (sin orderBy en Firestore, que ocultaría
  // los productos sin "orden"/"createdAt") y se ordenan aquí.
  unsubscribeProducts = onSnapshot(collection(db, "products"), (snapshot) => {
    allProducts = [];
    snapshot.forEach((d) => allProducts.push({ id: d.id, ...d.data() }));
    allProducts = sortProducts(allProducts);
    loadingIndicator.hidden = true;
    populateCategoryFilter();
    renderGrid();
  }, (err) => {
    loadingIndicator.hidden = true;
    showToast("Error cargando productos: " + err.message, "error");
  });
}

const CATEGORY_LABELS = {
  cakes: "Cakes personalizados",
  postres: "Postres y bufet",
  ramos: "Ramos de rosas",
  sorpresas: "Entretenimiento y sorpresas",
  decoracion: "Decoración con globos",
  hombre: "Regalos hombre",
  mujer: "Regalos mujer",
  nino: "Regalos niño",
  nina: "Regalos niña",
  combos_alimentos: "Combos de alimentos y bebidas",
  combos_cumple: "Combos para cumpleaños"
};

function populateCategoryFilter() {
  const cats = [...new Set(allProducts.map(p => p.categoria).filter(Boolean))].sort();
  const current = categoryFilter.value;
  categoryFilter.innerHTML = '<option value="">Todas las categorías</option>' +
    cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(CATEGORY_LABELS[c] || c)}</option>`).join("");
  categoryFilter.value = current;
}

function formatAdminPrice(value, currency = "CUP") {
  const amount = Number(value) || 0;
  const formatted = amount.toLocaleString("es", {
    minimumFractionDigits: currency === "CUP" ? 0 : 2,
    maximumFractionDigits: 2
  });
  if (currency === "USD") return "$" + formatted;
  if (currency === "EUR") return formatted + " €";
  return formatted + " CUP";
}

function renderGrid() {
  const term = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;

  const filtered = allProducts.filter(p => {
    const matchesTerm = !term || (p.nombre || "").toLowerCase().includes(term);
    const matchesCat = !cat || p.categoria === cat;
    return matchesTerm && matchesCat;
  });

  emptyState.hidden = filtered.length !== 0;
  productGrid.innerHTML = filtered.map(p => `
    <div class="product-card" data-id="${p.id}">
      <img src="${p.imagenPrincipal || 'https://placehold.co/300x300?text=Sin+imagen'}" alt="${escapeHtml(p.nombre || '')}" loading="lazy">
      <div class="product-card-body">
        <p class="product-card-name">${escapeHtml(p.nombre || 'Sin nombre')}</p>
        <p class="product-card-price">${formatAdminPrice(p.precio, p.currency || "CUP")}</p>
        <div class="product-card-badges">
          <span class="badge badge-cat">${escapeHtml(CATEGORY_LABELS[p.categoria] || p.categoria || 'Sin categoría')}</span>
          ${p.estado === 'Agotado' ? '<span class="badge badge-agotado">Agotado</span>' : ''}
          ${isHiddenProduct(p) ? '<span class="badge badge-agotado">Oculto en la web</span>' : ''}
          ${p.destacado ? '<span class="badge badge-destacado">★ Destacado</span>' : ''}
        </div>
      </div>
    </div>
  `).join("");

  productGrid.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", () => openEditModal(card.dataset.id));
  });
}

searchInput.addEventListener("input", renderGrid);
categoryFilter.addEventListener("change", renderGrid);

$("new-product-btn").addEventListener("click", () => openNewModal());
$("add-presentation-btn").addEventListener("click", () => {
  const name = $("f-nombre").value.trim();
  const used = new Set([...$("presentations-list").querySelectorAll("[data-pres-units]")].map(input => Number(input.value)).filter(Boolean));
  const nextUnits = [6, 12, 20, 24, 25, 30, 40].find(value => !used.has(value)) || "";
  addPresentationRow({ unidades:nextUnits, nombre:nextUnits&&name?buildPresentationTitle(name,nextUnits):"", tituloAutomatico:!!(nextUnits&&name), currency:$("f-currency").value||"CUP" });
});
$("modal-close").addEventListener("click", closeProductModal);
$("cancel-btn").addEventListener("click", closeProductModal);

function openNewModal() {
  productForm.reset();
  $("product-id").value = "";
  modalTitle.textContent = "Nuevo producto";
  deleteProductBtn.hidden = true;
  $("toggle-visibility-btn").hidden = true;
  currentMainImageBlob = null;
  currentExtraImageBlobs = [];
  existingMainImageUrl = "";
  existingExtraUrls = [];
  $("f-currency").value = currencyConfig.displayCurrency || "CUP";
  renderPresentationRows([]);
  $("main-image-preview").hidden = true;
  $("main-image-preview").removeAttribute("src");
  $("image-empty-state").hidden = false;
  $("btn-edit-current-image").hidden = true;
  updateCatalogImagePreview("");
  updateCatalogProductPreview();
  renderExtraPreviews();
  productModal.hidden = false;
}

function openEditModal(id) {
  const p = allProducts.find(x => x.id === id);
  if (!p) return;
  productForm.reset();
  $("product-id").value = id;
  modalTitle.textContent = "Editar producto";
  deleteProductBtn.hidden = false;
  $("toggle-visibility-btn").hidden = false;
  updateVisibilityButton(p.estado || "Disponible");

  $("f-nombre").value = p.nombre || "";
  $("f-descripcion").value = p.descripcion || "";
  $("f-precio").value = p.precio ?? "";
  $("f-currency").value = ["CUP", "USD", "EUR"].includes(p.currency) ? p.currency : "CUP";
  $("f-categoria").value = p.categoria || "cakes";
  $("f-unidad").value = p.unidad || "unidad";
  $("f-unidad-etiqueta").value = p.unidadEtiqueta || "";
  $("f-icono").value = p.icono || "🎂";
  $("f-estado").value = p.estado || "Disponible";
  $("f-destacado").checked = !!p.destacado;
  $("f-orden").value = (typeof p.orden === "number") ? p.orden : "";
  const productPresentations = Array.isArray(p.presentaciones) && p.presentaciones.length ? p.presentaciones : suggestedPresentations(p);
  renderPresentationRows(productPresentations);

  currentMainImageBlob = null;
  currentExtraImageBlobs = [];
  existingMainImageUrl = p.imagenPrincipal || "";
  existingExtraUrls = Array.isArray(p.imagenes) ? [...p.imagenes] : [];

  const preview = $("main-image-preview");
  if (existingMainImageUrl) {
    preview.src = existingMainImageUrl;
    preview.hidden = false;
    $("image-empty-state").hidden = true;
  } else {
    preview.hidden = true;
    preview.removeAttribute("src");
    $("image-empty-state").hidden = false;
  }
  updateCatalogImagePreview(existingMainImageUrl);
  $("btn-edit-current-image").hidden = !existingMainImageUrl;
  updateCatalogProductPreview();
  renderExtraPreviews();

  productModal.hidden = false;
}

function closeProductModal() {
  productModal.hidden = true;
}

function updateCatalogImagePreview(src) {
  const img = $("catalog-image-preview");
  const placeholder = $("catalog-image-placeholder");
  if (src) {
    img.src = src;
    img.hidden = false;
    placeholder.hidden = true;
  } else {
    img.hidden = true;
    img.removeAttribute("src");
    placeholder.hidden = false;
  }
}

function updateCatalogProductPreview() {
  const name = $("f-nombre").value.trim() || "Nombre del producto";
  const description = $("f-descripcion").value.trim() || "Descripción del producto";
  const amount = $("f-precio").value;
  const currency = $("f-currency").value || "CUP";
  const unit = $("f-unidad").value;
  const unitLabel = $("f-unidad-etiqueta").value.trim() || "unidad";
  $("catalog-name-preview").textContent = name;
  $("catalog-description-preview").textContent = description;
  $("catalog-price-preview").textContent = unit === "cotizar"
    ? "Precio a cotizar"
    : (amount ? formatAdminPrice(amount, currency) : "Precio") + (unit === "unidad" ? " / " + unitLabel : "");
  $("catalog-action-preview").innerHTML = unit === "cotizar"
    ? '<button type="button" class="catalog-preview-add" disabled>Cotizar</button>'
    : ($("f-estado").value === "Agotado"
      ? '<button type="button" class="catalog-preview-add" disabled>Agotado</button>'
      : '<button type="button" disabled>−</button><span>1</span><button type="button" disabled>+</button><button type="button" class="catalog-preview-add" disabled>＋ Agregar</button>');
}

["f-nombre", "f-descripcion", "f-precio", "f-currency", "f-unidad", "f-unidad-etiqueta", "f-estado"].forEach(id => {
  $(id).addEventListener("input", () => {
    if (id === "f-nombre" && !$("presentations-list").children.length) {
      const suggestions = suggestedPresentations({ nombre: $("f-nombre").value, currency: $("f-currency").value });
      if (suggestions.length) renderPresentationRows(suggestions);
    }
    if (id === "f-nombre") updateAutoPresentationPrices();
    updateCatalogProductPreview();
    if (id === "f-estado") updateVisibilityButton($("f-estado").value);
  });
  $(id).addEventListener("change", () => {
    updateCatalogProductPreview();
    if (id === "f-estado") updateVisibilityButton($("f-estado").value);
  });
});

productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = $("product-id").value;
  const saveBtn = $("save-btn");
  saveBtn.disabled = true;
  saveBtn.textContent = "Guardando...";

  try {
    let mainImageUrl = existingMainImageUrl;
    if (currentMainImageBlob) {
      showUploadProgress(true, "Procesando imagen...");
      mainImageUrl = await blobToBase64(currentMainImageBlob);
      showUploadProgress(false);
    }

    let extraUrls = [...existingExtraUrls];
    if (currentExtraImageBlobs.length) {
      showUploadProgress(true, "Procesando imágenes adicionales...");
      for (const blob of currentExtraImageBlobs) {
        const dataUrl = await blobToBase64(blob);
        extraUrls.push(dataUrl);
      }
      showUploadProgress(false);
    }

    const payload = {
      nombre: $("f-nombre").value.trim(),
      descripcion: $("f-descripcion").value.trim(),
      precio: parseFloat($("f-precio").value) || 0,
      currency: ["CUP", "USD", "EUR"].includes($("f-currency").value) ? $("f-currency").value : "CUP",
      categoria: $("f-categoria").value,
      unidad: $("f-unidad").value,
      unidadEtiqueta: $("f-unidad-etiqueta").value.trim(),
      icono: $("f-icono").value.trim() || "🎂",
      estado: $("f-estado").value,
      destacado: $("f-destacado").checked,
      imagenPrincipal: mainImageUrl,
      imagenes: extraUrls,
      presentaciones: collectPresentations(),
      updatedAt: serverTimestamp()
    };

    const ordenRaw = $("f-orden").value.trim();
    if (ordenRaw !== "") {
      payload.orden = parseInt(ordenRaw, 10) || 0;
    } else {
      const maxOrden = allProducts.reduce((m, p) => Math.max(m, typeof p.orden === "number" ? p.orden : -1), -1);
      payload.orden = maxOrden + 1;
    }

    if (id) {
      await updateDoc(doc(db, "products", id), payload);
      showToast("Producto actualizado ✔", "success");
    } else {
      payload.createdAt = serverTimestamp();
      await addDoc(collection(db, "products"), payload);
      showToast("Producto creado ✔", "success");
    }

    triggerCatalogRefresh();
    closeProductModal();
  } catch (err) {
    showToast("Error al guardar: " + err.message, "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Guardar cambios";
  }
});

function updateVisibilityButton(state) {
  const btn = $("toggle-visibility-btn");
  const hidden = state === "Oculto";
  btn.textContent = hidden ? "Mostrar producto en la tienda" : "Ocultar producto";
  btn.classList.toggle("is-hidden", hidden);
  btn.setAttribute("aria-pressed", String(hidden));
}

$("toggle-visibility-btn").addEventListener("click", async () => {
  const id = $("product-id").value;
  const btn = $("toggle-visibility-btn");
  if (!id) {
    $("f-estado").value = $("f-estado").value === "Oculto" ? "Disponible" : "Oculto";
    updateVisibilityButton($("f-estado").value);
    updateCatalogProductPreview();
    showToast("El estado se aplicará cuando guardes el producto.", "success");
    return;
  }
  const product = allProducts.find(p => p.id === id);
  if (!product) return;
  const hiding = product.estado !== "Oculto";
  const nextState = hiding ? "Oculto" : (product.estadoVisiblePrevio || "Disponible");
  btn.disabled = true;
  btn.textContent = hiding ? "Ocultando..." : "Mostrando...";
  try {
    await updateDoc(doc(db, "products", id), {
      estado: nextState,
      estadoVisiblePrevio: hiding ? (product.estado || "Disponible") : null,
      updatedAt: serverTimestamp()
    });
    $("f-estado").value = nextState;
    updateVisibilityButton(nextState);
    updateCatalogProductPreview();
    triggerCatalogRefresh();
    showToast(hiding ? "Producto ocultado de la tienda ✔" : "Producto visible nuevamente ✔", "success");
  } catch (err) {
    showToast("No se pudo cambiar la visibilidad: " + err.message, "error");
    updateVisibilityButton(product.estado);
  } finally {
    btn.disabled = false;
  }
});

deleteProductBtn.addEventListener("click", () => {
  pendingDeleteId = $("product-id").value;
  confirmModal.hidden = false;
});

$("confirm-cancel").addEventListener("click", () => {
  confirmModal.hidden = true;
  pendingDeleteId = null;
});

$("confirm-delete").addEventListener("click", async () => {
  if (!pendingDeleteId) return;
  const btn = $("confirm-delete");
  btn.disabled = true;
  btn.textContent = "Eliminando...";
  try {
    await deleteDoc(doc(db, "products", pendingDeleteId));
    showToast("Producto eliminado", "success");
    triggerCatalogRefresh();
    confirmModal.hidden = true;
    closeProductModal();
  } catch (err) {
    showToast("Error al eliminar: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Sí, eliminar";
    pendingDeleteId = null;
  }
});

function decodeStoragePath(downloadUrl) {
  try {
    const match = downloadUrl.match(/\/o\/(.+)\?/);
    return match ? decodeURIComponent(match[1]) : null;
  } catch { return null; }
}

$("btn-camera").addEventListener("click", () => $("input-camera").click());
$("btn-gallery").addEventListener("click", () => $("input-gallery").click());

$("btn-edit-current-image").addEventListener("click", async () => {
  try {
    let imageBlob = currentMainImageBlob;
    if (!imageBlob) {
      if (!existingMainImageUrl) {
        showToast("Este producto todavía no tiene una imagen para editar.", "error");
        return;
      }
      const response = await fetch(existingMainImageUrl);
      if (!response.ok) throw new Error("No se pudo descargar la imagen actual.");
      imageBlob = await response.blob();
    }

    const editableFile = new File(
      [imageBlob],
      "foto-producto-actual." + ((imageBlob.type || "image/jpeg").split("/")[1] || "jpg"),
      { type: imageBlob.type || "image/jpeg" }
    );

    openCropModal(editableFile, async (blob) => {
      currentMainImageBlob = blob;
      const previewUrl = URL.createObjectURL(blob);
      $("main-image-preview").src = previewUrl;
      $("main-image-preview").hidden = false;
      $("image-empty-state").hidden = true;
      $("btn-edit-current-image").hidden = false;
      updateCatalogImagePreview(previewUrl);
      showToast("Imagen actualizada. Guarda los cambios del producto para publicarla.", "success");
    });
  } catch (error) {
    console.error("No se pudo abrir la imagen actual para editar:", error);
    showToast("No se pudo abrir la foto actual. Puedes volver a seleccionarla desde tu dispositivo.", "error");
  }
});
$("btn-add-extra").addEventListener("click", () => $("input-extra").click());

$("input-camera").addEventListener("change", (e) => handleMainImageSelected(e.target.files[0]));
$("input-gallery").addEventListener("change", (e) => handleMainImageSelected(e.target.files[0]));
$("input-extra").addEventListener("change", (e) => {
  [...e.target.files].forEach(file => handleExtraImageSelected(file));
  e.target.value = "";
});

function handleMainImageSelected(file) {
  if (!file) return;
  openCropModal(file, async (blob) => {
    currentMainImageBlob = blob;
    const preview = $("main-image-preview");
    const imageUrl = URL.createObjectURL(blob);
    preview.src = imageUrl;
    preview.hidden = false;
    $("image-empty-state").hidden = true;
    $("btn-edit-current-image").hidden = false;
    updateCatalogImagePreview(imageUrl);
  });
}

function handleExtraImageSelected(file) {
  if (!file) return;
  if (existingExtraUrls.length + currentExtraImageBlobs.length >= 2) {
    showToast("Máximo 2 imágenes adicionales por producto (para no exceder el límite gratuito de la base de datos).", "error");
    return;
  }
  openCropModal(file, async (blob) => {
    currentExtraImageBlobs.push(blob);
    renderExtraPreviews();
  });
}

function renderExtraPreviews() {
  const container = $("extra-images-preview");
  container.innerHTML = "";

  existingExtraUrls.forEach((url, idx) => {
    const div = document.createElement("div");
    div.className = "extra-thumb";
    div.innerHTML = `<img src="${url}"><button type="button" aria-label="Quitar">✕</button>`;
    div.querySelector("button").addEventListener("click", () => {
      existingExtraUrls.splice(idx, 1);
      renderExtraPreviews();
    });
    container.appendChild(div);
  });

  currentExtraImageBlobs.forEach((blob, idx) => {
    const div = document.createElement("div");
    div.className = "extra-thumb";
    div.innerHTML = `<img src="${URL.createObjectURL(blob)}"><button type="button" aria-label="Quitar">✕</button>`;
    div.querySelector("button").addEventListener("click", () => {
      currentExtraImageBlobs.splice(idx, 1);
      renderExtraPreviews();
    });
    container.appendChild(div);
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function showUploadProgress(show, text) {
  const box = $("upload-progress");
  const bar = $("upload-progress-bar");
  box.hidden = !show;
  if (show) {
    $("upload-progress-text").textContent = text || "Subiendo...";
    bar.style.width = "70%";
  } else {
    bar.style.width = "100%";
    setTimeout(() => { bar.style.width = "0%"; }, 300);
  }
}

const cropStage = $("crop-stage");
const cropImage = $("crop-image");
const cropZoom = $("crop-zoom");
const cropState = { scale: 1, baseScale: 1, x: 0, y: 0, naturalW: 0, naturalH: 0, dragging: false, startX: 0, startY: 0, mode: "fit" };

function setCropMode(mode) {
  cropState.mode = mode;
  $("crop-fit").classList.toggle("active", mode === "fit");
  $("crop-fill").classList.toggle("active", mode === "fill");
  resetCropView();
}

function resetCropView() {
  const stageSize = cropStage.clientWidth || 320;
  const w = cropState.naturalW;
  const h = cropState.naturalH;
  cropState.baseScale = cropState.mode === "fill"
    ? stageSize / Math.min(w, h)
    : stageSize / Math.max(w, h);
  cropState.scale = cropState.baseScale;
  cropState.x = (stageSize - w * cropState.scale) / 2;
  cropState.y = (stageSize - h * cropState.scale) / 2;
  cropZoom.value = "1";
  applyCropTransform();
}

function openCropModal(file, onDone) {
  const reader = new FileReader();
  reader.onload = () => {
    cropImage.onload = () => {
      cropState.naturalW = cropImage.naturalWidth;
      cropState.naturalH = cropImage.naturalHeight;
      cropState.mode = "fit";
      setCropMode("fit");
      cropModal.hidden = false;
    };
    cropImage.src = reader.result;
  };
  reader.onerror = () => showToast("No se pudo leer la imagen seleccionada.", "error");
  reader.readAsDataURL(file);
  cropCallback = onDone;
}

function applyCropTransform() {
  cropImage.style.width = cropState.naturalW * cropState.scale + "px";
  cropImage.style.height = cropState.naturalH * cropState.scale + "px";
  cropImage.style.transform = `translate(${cropState.x}px, ${cropState.y}px)`;
}

function clampCropPosition() {
  const stageSize = cropStage.clientWidth || 320;
  const w = cropState.naturalW * cropState.scale;
  const h = cropState.naturalH * cropState.scale;
  if (cropState.mode === "fill") {
    cropState.x = Math.min(0, Math.max(stageSize - w, cropState.x));
    cropState.y = Math.min(0, Math.max(stageSize - h, cropState.y));
  } else {
    cropState.x = Math.min(stageSize - w, Math.max(0, cropState.x));
    cropState.y = Math.min(stageSize - h, Math.max(0, cropState.y));
  }
}

cropZoom.addEventListener("input", () => {
  const stageSize = cropStage.clientWidth || 320;
  const factor = Number(cropZoom.value);
  const oldScale = cropState.scale;
  const centerX = stageSize / 2;
  const centerY = stageSize / 2;
  const ratio = (cropState.baseScale * factor) / oldScale;
  cropState.x = centerX - (centerX - cropState.x) * ratio;
  cropState.y = centerY - (centerY - cropState.y) * ratio;
  cropState.scale = cropState.baseScale * factor;
  clampCropPosition();
  applyCropTransform();
});

$("crop-fit").addEventListener("click", () => setCropMode("fit"));
$("crop-fill").addEventListener("click", () => setCropMode("fill"));
$("crop-reset").addEventListener("click", resetCropView);

function cropPointerMove(x, y) {
  if (!cropState.dragging) return;
  cropState.x = x - cropState.startX;
  cropState.y = y - cropState.startY;
  clampCropPosition();
  applyCropTransform();
}
function cropPointerUp() { cropState.dragging = false; }

cropStage.addEventListener("pointerdown", (e) => {
  cropState.dragging = true;
  cropState.startX = e.clientX - cropState.x;
  cropState.startY = e.clientY - cropState.y;
  cropStage.setPointerCapture?.(e.pointerId);
});
cropStage.addEventListener("pointermove", (e) => cropPointerMove(e.clientX, e.clientY));
cropStage.addEventListener("pointerup", cropPointerUp);
cropStage.addEventListener("pointercancel", cropPointerUp);

$("crop-close").addEventListener("click", () => { cropModal.hidden = true; });
$("crop-cancel").addEventListener("click", () => { cropModal.hidden = true; });

$("crop-confirm").addEventListener("click", async () => {
  const outputSize = Number($("crop-output-size").value) || 1200;
  const stageSize = cropStage.clientWidth || 320;
  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, outputSize, outputSize);
  const ratio = outputSize / stageSize;
  ctx.drawImage(
    cropImage,
    cropState.x * ratio,
    cropState.y * ratio,
    cropState.naturalW * cropState.scale * ratio,
    cropState.naturalH * cropState.scale * ratio
  );
  const blob = await compressCanvas(canvas, outputSize >= 1600 ? 260 : 180);
  if (!blob) {
    showToast("No se pudo procesar la imagen. Inténtalo de nuevo.", "error");
    return;
  }
  if (cropCallback) await cropCallback(blob);
  cropModal.hidden = true;
});
function compressCanvas(canvas, targetKB = 120) {
  return new Promise((resolve) => {
    let quality = 0.85;
    function tryCompress() {
      canvas.toBlob((blob) => {
        if (!blob) return resolve(null);
        if (blob.size / 1024 <= targetKB || quality <= 0.4) {
          resolve(blob);
        } else {
          quality -= 0.1;
          tryCompress();
        }
      }, "image/jpeg", quality);
    }
    tryCompress();
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

let toastTimer = null;
function showToast(msg, type = "") {
  const toast = $("toast");
  toast.textContent = msg;
  toast.className = "toast" + (type ? " toast-" + type : "");
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}
