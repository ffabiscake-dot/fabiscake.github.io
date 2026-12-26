/* ============================================================
   FABI'S CAKE — Sistema de pedidos integrado
   Usa el catálogo Firestore y el carrito existente. El envío final
   es por WhatsApp; Firestore no permite escrituras de pedidos
   según las reglas actuales, por lo que no se simula persistencia.
   ============================================================ */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = { products: [], query: "", category: "all", custom: {}, reviewReady: false, sending: false };
  const money = (value, currency) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "A cotizar";
    const formatted = n.toLocaleString("es", {minimumFractionDigits: currency === "CUP" ? 0 : 2, maximumFractionDigits: 2});
    return currency === "USD" ? "USD " + formatted : currency === "EUR" ? "EUR " + formatted : formatted + " CUP";
  };
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cartApi = () => window.FabisCakeCart;
  const cart = () => cartApi() ? cartApi().snapshot() : [];
  const keyOf = item => String(item.row) + "::" + String(item.presentationSize || 0);
  const productOf = item => cartApi() ? cartApi().product(item.row) : null;
  const categoryName = value => Array.isArray(value) ? value.join(", ") : String(value || "Otros");
  function isCake(item, product) {
    const text = (item.name + " " + (product && product.name || "") + " " + categoryName(product && product.cat)).toLowerCase();
    return /cake|torta|pastel|panetela|cakes/.test(text);
  }
  function isDessert(item, product) {
    const text = (item.name + " " + (product && product.name || "") + " " + categoryName(product && product.cat)).toLowerCase();
    return /postre|dulce|cangrejito|churro|croqueta|empanad|don(a|as)|buñuelo|pastelito|galleta/.test(text);
  }
  function availableProducts() { return state.products.filter(p => !p._hidden && p.estado !== "Oculto"); }
  function renderCategories() {
    const select = $("orderCategory"); if (!select) return;
    const values = [...new Set(availableProducts().flatMap(p => Array.isArray(p.cat) ? p.cat : [p.cat]).filter(Boolean))].sort();
    const current = state.category;
    select.innerHTML = '<option value="all">Todas las categorías</option>' + values.map(v => '<option value="' + esc(v) + '">' + esc(v) + '</option>').join("");
    select.value = values.includes(current) ? current : "all"; state.category = select.value;
  }
  function renderProducts() {
    const target = $("orderProductGrid"); if (!target) return;
    let products = availableProducts();
    if (state.query) products = products.filter(p => (p.name + " " + (p.desc || "")).toLowerCase().includes(state.query));
    if (state.category !== "all") products = products.filter(p => (Array.isArray(p.cat) ? p.cat : [p.cat]).includes(state.category));
    if (!products.length) { target.innerHTML = '<p class="order-empty">No encontramos productos con esos filtros.</p>'; return; }
    target.innerHTML = products.map(p => {
      const variants = Array.isArray(p.presentations) ? p.presentations.filter(v => Number(v.units) > 0) : [];
      const price = p.unit === "cotizar" ? "Precio a cotizar" : money(p.price, p.currency || "CUP");
      const stockLabel = p.estado === "Agotado" ? "Agotado" : (Number.isFinite(Number(p.stock)) && p.stock !== null ? (Number(p.stock) > 0 ? Number(p.stock) + " disponibles" : "Agotado") : "Disponible");
      const img = p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' : '<span class="order-product-placeholder">' + esc(p.icon || "🎂") + '</span>';
      const select = variants.length ? '<label class="order-variant-label" for="orderVariant-' + esc(p.row) + '">Presentación</label><select class="order-variant" id="orderVariant-' + esc(p.row) + '" data-variant="' + esc(p.row) + '">' + variants.map(v => '<option value="' + Number(v.units) + '">' + esc(v.title || (v.units + " unidades")) + ' — ' + (v.price == null ? "A cotizar" : money(v.price, v.currency || p.currency || "CUP")) + '</option>').join("") + '</select>' : "";
      const disabled = p.estado === "Agotado" || (p.stock !== null && p.stock !== undefined && p.stock !== "" && Number(p.stock) <= 0);
      return '<article class="order-product-card"><div class="order-product-image">' + img + '</div><div class="order-product-info"><h4>' + esc(p.name) + '</h4><p>' + esc(p.desc || "") + '</p><strong>' + price + '</strong>' + (stockLabel === "Agotado" ? '<span class="order-stock out">Agotado</span>' : '<span class="order-stock">' + esc(stockLabel) + '</span>') + select + '<button type="button" class="order-add-product" data-add-product="' + esc(p.row) + '"' + (disabled ? " disabled" : "") + '>' + (disabled ? "No disponible" : "＋ Agregar al pedido") + '</button></div></article>';
    }).join("");
  }
  function getCustom(item) {
    const key = keyOf(item);
    if (!state.custom[key]) state.custom[key] = {};
    return state.custom[key];
  }
  function customField(key, label, placeholder, value) {
    return '<div class="order-custom-field"><label for="' + key + '">' + label + '</label><input id="' + key + '" data-custom-key="' + key + '" placeholder="' + placeholder + '" value="' + esc(value || "") + '"></div>';
  }
  function customArea(key, label, value) {
    return '<div class="order-custom-field order-field-full"><label for="' + key + '">' + label + '</label><textarea id="' + key + '" data-custom-key="' + key + '" rows="2">' + esc(value || "") + '</textarea></div>';
  }
  function renderCartItems() {
    const target = $("orderCartItems"); if (!target) return;
    const items = cart();
    if (!items.length) { target.innerHTML = '<p class="order-empty">Todavía no has agregado productos. Puedes seleccionar arriba o añadirlos desde el catálogo principal.</p>'; renderSummary(); return; }
    target.innerHTML = items.map((item, index) => {
      const product = productOf(item), custom = getCustom(item), cake = isCake(item, product), dessert = isDessert(item, product);
      const img = item.img ? '<img src="' + esc(item.img) + '" alt="" loading="lazy">' : '<span>🎂</span>';
      const linePrice = item.unit === "cotizar" ? "Pendiente de cotización" : money(Number(item.price) * (item.presentationSize ? (Number(item.presentationPacks) || 1) : Number(item.qty)), item.currency || "CUP");
      const fields = cake
        ? customField("oc-" + index + "-size", "Tamaño / diámetro", "Ej. 20 cm, 1 kg…", custom.size) +
          customField("oc-" + index + "-levels", "Número de niveles", "Ej. 1, 2 o 3", custom.levels) +
          customField("oc-" + index + "-flavor", "Sabor", "Chocolate, vainilla…", custom.flavor) +
          customField("oc-" + index + "-filling", "Relleno", "Frutas, crema…", custom.filling) +
          customField("oc-" + index + "-coverage", "Cobertura", "Merengue, fondant…", custom.coverage) +
          customArea("oc-" + index + "-colors", "Colores y temática", custom.colors) +
          customArea("oc-" + index + "-dedication", "Dedicatoria", custom.dedication)
        : dessert
          ? customField("oc-" + index + "-flavor", "Sabores", "Indica los sabores deseados…", custom.flavor) +
            customField("oc-" + index + "-presentation", "Presentación", "Bandeja, caja u otra…", custom.presentation) +
            customArea("oc-" + index + "-details", "Detalles de la presentación", custom.details)
          : customArea("oc-" + index + "-details", "Personalización / detalles del producto", custom.details);
      return '<article class="order-cart-line"><div class="order-line-top"><div class="order-line-image">' + img + '</div><div class="order-line-meta"><b>' + esc(item.name) + '</b><small>' + (item.presentationSize ? (item.presentationPacks || 1) + ' paquete(s) de ' + item.presentationSize + ' unidades · ' : '') + 'Cantidad: ' + item.qty + '</small><strong>' + linePrice + '</strong></div><div class="order-line-actions"><button type="button" data-qty="' + index + '" data-delta="-1" aria-label="Disminuir cantidad">−</button><span>' + (item.presentationSize ? (item.presentationPacks || 1) : item.qty) + '</span><button type="button" data-qty="' + index + '" data-delta="1" aria-label="Aumentar cantidad">＋</button><button type="button" class="order-remove" data-remove="' + index + '">Quitar</button></div></div><details class="order-custom-details"><summary>' + (cake ? "Personalizar cake" : dessert ? "Personalizar dulce o postre" : "Añadir personalización") + '</summary><div class="order-custom-grid">' + fields + '<p class="order-reference-hint">Si tienes una foto de referencia, podrás enviarla directamente en el chat de WhatsApp después de abrirlo.</p></div></details></article>';
    }).join("");
    renderSummary();
  }
  function renderSummary() {
    const itemsTarget = $("orderSummaryItems"), totalsTarget = $("orderSummaryTotals");
    if (!itemsTarget || !totalsTarget) return;
    const items = cart();
    if (!items.length) { itemsTarget.innerHTML = '<p class="order-empty">Agrega productos para ver el resumen.</p>'; totalsTarget.innerHTML = ""; return; }
    const totals = {}, quoteCount = 0;
    let quoteItems = 0;
    itemsTarget.innerHTML = items.map(item => {
      const qty = item.presentationSize ? (Number(item.presentationPacks) || 1) : Number(item.qty);
      const price = Number(item.price);
      const isQuote = item.unit === "cotizar" || !Number.isFinite(price) || price <= 0;
      if (isQuote) quoteItems++;
      else totals[item.currency || "CUP"] = (totals[item.currency || "CUP"] || 0) + price * qty;
      const custom = state.custom[keyOf(item)] || {};
      const customText = Object.entries(custom).filter(([,value]) => String(value || "").trim()).map(([key,value]) => key.replace(/-/g," ") + ": " + value).join(" · ");
      const image = item.img ? '<img src="' + esc(item.img) + '" alt="" loading="lazy">' : '<span class="order-summary-placeholder">🎂</span>';
      return '<div class="order-summary-item">' + image + '<div class="order-summary-meta"><span>' + esc(item.name) + ' × ' + qty + '</span><small>Precio unitario: ' + (isQuote ? "A cotizar" : money(price, item.currency || "CUP")) + '</small>' + (customText ? '<small>Personalización: ' + esc(customText) + '</small>' : '') + '</div><b>' + (isQuote ? "A cotizar" : money(price * qty, item.currency || "CUP")) + '</b></div>';
    }).join("");
    totalsTarget.innerHTML = Object.entries(totals).map(([currency, amount]) => '<div class="order-total-row"><span>Subtotal ' + currency + '</span><b>' + money(amount, currency) + '</b></div>').join("") +
      (quoteItems ? '<div class="order-total-row"><span>Productos pendientes de cotización</span><b>' + quoteItems + '</b></div>' : "") +
      '<div class="order-total-row"><span>Entrega</span><b>Por confirmar</b></div>' +
      '<div class="order-total-row order-grand-total"><span>Total estimado</span><b>' + (Object.keys(totals).length ? Object.entries(totals).map(([c,v]) => money(v,c)).join(" + ") : "Pendiente de cotización") + '</b></div>';
    $("orderReviewPanel").hidden = true; state.reviewReady = false;
  }
  function collectCustomizations() {
    return cart().map(item => ({name:item.name, qty:item.qty, details:state.custom[keyOf(item)] || {}}));
  }
  function field(id) { return $(id) ? $(id).value.trim() : ""; }
  function validateForm() {
    const form = $("orderPageForm");
    if (!cart().length) { $("orderFormStatus").textContent = "Agrega al menos un producto antes de continuar."; $("orderProductGrid").scrollIntoView({behavior:"smooth",block:"center"}); return false; }
    const delivery = document.querySelector('input[name="orderDelivery"]:checked')?.value || "Entrega a domicilio";
    $("orderAddress").required = delivery === "Entrega a domicilio";
    const other = field("orderEventType") === "Otro";
    $("orderOtherEvent").required = other;
    if (!form.reportValidity()) { $("orderFormStatus").textContent = "Revisa los campos obligatorios marcados."; return false; }
    const phoneDigits = field("orderBuyerPhone").replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) { $("orderFormStatus").textContent = "Introduce un teléfono válido con entre 7 y 15 dígitos."; $("orderBuyerPhone").focus(); return false; }
    if (field("orderDate") < $("orderDate").min) { $("orderFormStatus").textContent = "Selecciona una fecha con al menos 72 horas de anticipación."; $("orderDate").focus(); return false; }
    if (other && !field("orderOtherEvent")) { $("orderOtherEvent").focus(); return false; }
    $("orderFormStatus").textContent = "";
    return true;
  }
  function buildMessage() {
    const items = cart(), delivery = document.querySelector('input[name="orderDelivery"]:checked')?.value || "";
    const totals = {};
    const lines = ["FABI'S CAKE - NUEVO PEDIDO", "", "DATOS DEL CLIENTE", "Nombre: " + field("orderBuyerName"), "Teléfono: " + field("orderBuyerPhone"), "Correo: " + (field("orderBuyerEmail") || "No indicado"), "", "PRODUCTOS SOLICITADOS"];
    items.forEach((item, index) => {
      const qty = item.presentationSize ? (Number(item.presentationPacks) || 1) : Number(item.qty);
      const quote = item.unit === "cotizar" || !Number.isFinite(Number(item.price)) || Number(item.price) <= 0;
      const amount = Number(item.price) * qty;
      lines.push("Producto: " + item.name, "Cantidad: " + item.qty, "Precio: " + (quote ? "Pendiente de cotización" : money(item.price, item.currency || "CUP")), "Subtotal: " + (quote ? "A cotizar" : money(amount, item.currency || "CUP")));
      const custom = state.custom[keyOf(item)] || {};
      Object.entries(custom).forEach(([key, value]) => { if (String(value || "").trim()) lines.push(key + ": " + value); });
      lines.push("");
      if (!quote) totals[item.currency || "CUP"] = (totals[item.currency || "CUP"] || 0) + amount;
    });
    lines.push("INFORMACIÓN DEL EVENTO", "Tipo: " + (field("orderEventType") === "Otro" ? field("orderOtherEvent") : field("orderEventType")), "Fecha: " + field("orderDate"), "Hora: " + field("orderTime"), "Persona que recibe: " + field("orderRecipient"), "Invitados: " + (field("orderGuests") || "No indicado"), "", "ENTREGA", "Método: " + delivery, "Ciudad: " + field("orderCity"));
    if (delivery === "Entrega a domicilio") lines.push("Dirección: " + field("orderAddress"), "Número de vivienda: " + (field("orderHouse") || "No indicado"), "Referencias: " + (field("orderReferences") || "No indicadas"));
    else lines.push("Recogida: Maffo, Contramaestre, Santiago de Cuba (coordinar horario por WhatsApp).");
    lines.push("", "OBSERVACIONES:", field("orderNotes") || "Ninguna", "", "RESUMEN ECONÓMICO");
    Object.entries(totals).forEach(([currency, total]) => lines.push("Subtotal " + currency + ": " + money(total, currency)));
    lines.push("Entrega: Por confirmar", "Total estimado: " + (Object.keys(totals).length ? Object.entries(totals).map(([c,v]) => money(v,c)).join(" + ") : "Pendiente de cotización"), "", "Los productos personalizados y el costo de entrega se confirman con Fabi's Cake.");
    return lines.join("\n");
  }
  function refresh() { renderCategories(); renderProducts(); renderCartItems(); }
  function submit(e) {
    if (e) e.preventDefault();
    if (!validateForm()) return false;
    $("orderReviewPanel").hidden = false; state.reviewReady = true;
    $("orderFormStatus").textContent = "Resumen preparado. Revísalo y confirma para abrir WhatsApp.";
    $("orderReviewPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
    return false;
  }
  function sendToWhatsApp() {
    if (!state.reviewReady || state.sending || !validateForm()) return;
    state.sending = true;
    const button = $("orderSendButton"); button.disabled = true; button.textContent = "Preparando pedido…";
    const message = buildMessage();
    const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
    $("orderWhatsAppFallback").href = url;
    $("orderWhatsAppFallback").hidden = false;
    const opened = window.open(url, "_blank");
    $("orderFormStatus").textContent = opened ? "El pedido está preparado en WhatsApp. El carrito se conserva hasta que decidas vaciarlo." : "El navegador bloqueó la nueva pestaña. Usa el enlace que aparece abajo para abrir WhatsApp. Tu carrito se conserva.";
    button.textContent = "Pedido preparado";
    // No se vacía el carrito: el cliente conserva su selección hasta verificar el envío.
    state.sending = false;
  }
  function bind() {
    $("orderSearch").addEventListener("input", e => { state.query = e.target.value.toLowerCase().trim(); renderProducts(); });
    $("orderCategory").addEventListener("change", e => { state.category = e.target.value; renderProducts(); });
    $("orderProductGrid").addEventListener("click", e => {
      const button = e.target.closest("[data-add-product]"); if (!button || button.disabled) return;
      const row = button.dataset.addProduct, product = cartApi().product(row);
      if (!product) return;
      const variants = Array.isArray(product.presentations) ? product.presentations.filter(v => Number(v.units) > 0) : [];
      const select = document.querySelector('[data-variant="' + CSS.escape(row) + '"]');
      if (variants.length && select) {
        const variant = variants.find(v => Number(v.units) === Number(select.value));
        if (variant && variant.price != null && Number.isFinite(Number(variant.price))) cartApi().add(row, 1, {presentationSize:variant.units,presentationPacks:1,presentationTitle:variant.title,presentationPrice:Number(variant.price),presentationCurrency:variant.currency || product.currency || "CUP"});
        else cartApi().addQuote(row, {presentationSize:variant.units,presentationTitle:variant.title,presentationCurrency:variant.currency || product.currency || "CUP"});
      } else if (product.unit === "cotizar") cartApi().addQuote(row);
      else cartApi().add(row, 1);
      refresh();
      $("orderCartItems").scrollIntoView({behavior:"smooth",block:"nearest"});
    });
    $("orderCartItems").addEventListener("click", e => {
      const qty = e.target.closest("[data-qty]"), remove = e.target.closest("[data-remove]");
      if (qty) { cartApi().changeQty(Number(qty.dataset.qty), Number(qty.dataset.delta)); refresh(); }
      if (remove) { cartApi().remove(Number(remove.dataset.remove)); refresh(); }
    });
    $("orderCartItems").addEventListener("input", e => {
      const key = e.target.dataset.customKey; if (!key) return;
      state.reviewReady = false; $("orderReviewPanel").hidden = true;
      const match = key.match(/^oc-(\d+)-(.+)$/); if (!match) return;
      const item = cart()[Number(match[1])]; if (!item) return;
      const fieldName = match[2], custom = getCustom(item);
      custom[fieldName] = e.target.value;
      renderSummary();
    });
    document.querySelectorAll('input[name="orderDelivery"]').forEach(input => input.addEventListener("change", updateDelivery));
    $("orderEventType").addEventListener("change", () => { $("orderOtherEventWrap").hidden = field("orderEventType") !== "Otro"; });
    $("orderReviewButton").addEventListener("click", submit);
    $("orderSendButton").addEventListener("click", sendToWhatsApp);
    $("orderPageForm").addEventListener("submit", submit);
    $("orderPageForm").addEventListener("input", () => { state.reviewReady = false; $("orderReviewPanel").hidden = true; });
    $("orderPageForm").addEventListener("change", () => { state.reviewReady = false; $("orderReviewPanel").hidden = true; });
    const min = new Date(); min.setDate(min.getDate() + 3);
    const localMin = [min.getFullYear(), String(min.getMonth()+1).padStart(2,"0"), String(min.getDate()).padStart(2,"0")].join("-");
    $("orderDate").min = localMin;
    $("orderDate").value = "";
  }
  function updateDelivery() {
    const home = (document.querySelector('input[name="orderDelivery"]:checked')?.value || "").startsWith("Entrega");
    $("orderAddressFields").hidden = !home; $("orderPickupInfo").hidden = home;
    $("orderAddress").required = home;
  }
  window.addEventListener("products:ready", e => { state.products = Array.isArray(e.detail?.products) ? e.detail.products : []; refresh(); });
  window.addEventListener("products:error", () => { if (!state.products.length) $("orderProductGrid").innerHTML = '<p class="order-empty">No se pudo conectar al catálogo. Puedes volver a intentarlo o elegir productos en la sección Catálogo.</p>'; });
  window.addEventListener("fc-cart-updated", refresh);
  window.FabisOrderSystem = {refresh, submit};
  document.addEventListener("DOMContentLoaded", () => { bind(); if (Array.isArray(window.PRODUCTS)) state.products = window.PRODUCTS; refresh(); updateDelivery(); });
})();
