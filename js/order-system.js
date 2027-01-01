/* ============================================================
   FABI'S CAKE — Confirmación sencilla de pedidos
   Toma los productos y cantidades del carrito existente.
   El envío final se realiza por WhatsApp; no se simula
   persistencia de pedidos en Firestore.
   ============================================================ */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const state = { sending: false };

  const money = (value, currency) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "A cotizar";
    const formatted = n.toLocaleString("es", {
      minimumFractionDigits: currency === "CUP" ? 0 : 2,
      maximumFractionDigits: 2
    });
    if (currency === "USD") return "USD " + formatted;
    if (currency === "EUR") return "EUR " + formatted;
    return formatted + " CUP";
  };

  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  const cartApi = () => window.FabisCakeCart;
  const cart = () => cartApi() ? cartApi().snapshot() : [];

  function field(id) {
    return $(id) ? $(id).value.trim() : "";
  }

  function deliveryMethod() {
    const selected = document.querySelector('input[name="orderDelivery"]:checked');
    return selected ? selected.value : "Entrega a domicilio";
  }

  function itemQuantity(item) {
    if (Number(item.presentationSize) > 0) {
      return Number(item.presentationPacks) || Math.max(1, Math.round(Number(item.qty) / Number(item.presentationSize)));
    }
    return Number(item.qty) || 1;
  }

  function itemAmount(item) {
    const price = Number(item.price);
    if (item.unit === "cotizar" || !Number.isFinite(price) || price <= 0) return null;
    return price * itemQuantity(item);
  }

  function renderSummary() {
    const itemsTarget = $("orderSummaryItems");
    const totalsTarget = $("orderSummaryTotals");
    const sendButton = $("orderSendButton");
    if (!itemsTarget || !totalsTarget) return;

    const items = cart();
    if (window.FABIS_CATALOG_AUTHENTICATED !== true) {
      itemsTarget.innerHTML = '<p class="order-empty">Esperando la confirmación de los precios actuales desde Firebase. No se puede confirmar el pedido mientras no haya conexión.</p>';
      totalsTarget.innerHTML = "";
      if (sendButton) sendButton.disabled = true;
      return;
    }

    if (!items.length) {
      itemsTarget.innerHTML = '<p class="order-empty">Tu carrito está vacío. Cierra esta ventana y agrega productos desde el catálogo.</p>';
      totalsTarget.innerHTML = "";
      if (sendButton) sendButton.disabled = true;
      return;
    }

    if (sendButton) sendButton.disabled = false;
    const totals = {};
    let quoteCount = 0;

    itemsTarget.innerHTML = items.map(item => {
      const quantity = itemQuantity(item);
      const amount = itemAmount(item);
      const currency = item.currency || "CUP";
      const quoted = amount === null;
      if (quoted) quoteCount++;
      else totals[currency] = (totals[currency] || 0) + amount;

      const quantityLabel = Number(item.presentationSize) > 0
        ? quantity + (quantity === 1 ? " paquete" : " paquetes") + " · " + (Number(item.qty) || 0) + " unidades"
        : "Cantidad: " + (Number(item.qty) || 1);
      const image = item.img
        ? '<img src="' + esc(item.img) + '" alt="" loading="lazy">'
        : '<span class="order-summary-placeholder">' + esc(item.icon || "🎂") + '</span>';

      return '<div class="order-summary-item">' + image +
        '<div class="order-summary-meta"><span>' + esc(item.name) + '</span>' +
        '<small>' + quantityLabel + '</small>' +
        '<small>' + (quoted ? "Precio pendiente de cotización" : "Precio unitario: " + money(item.price, currency)) + '</small></div>' +
        '<b>' + (quoted ? "A cotizar" : money(amount, currency)) + '</b></div>';
    }).join("");

    const subtotals = Object.entries(totals).map(([currency, amount]) =>
      '<div class="order-total-row"><span>Subtotal ' + currency + '</span><b>' + money(amount, currency) + '</b></div>'
    ).join("");

    const estimated = Object.keys(totals).length
      ? Object.entries(totals).map(([currency, amount]) => money(amount, currency)).join(" + ")
      : "Pendiente de cotización";

    totalsTarget.innerHTML = subtotals +
      (quoteCount ? '<div class="order-total-row"><span>Productos a cotizar</span><b>' + quoteCount + '</b></div>' : '') +
      '<div class="order-total-row"><span>Entrega</span><b>Por confirmar</b></div>' +
      '<div class="order-total-row order-grand-total"><span>Total estimado</span><b>' + estimated + '</b></div>';
  }

  function updateDelivery() {
    const home = deliveryMethod() === "Entrega a domicilio";
    const addressFields = $("orderAddressFields");
    const pickupInfo = $("orderPickupInfo");
    const address = $("orderAddress");
    if (addressFields) addressFields.hidden = !home;
    if (pickupInfo) pickupInfo.hidden = home;
    if (address) address.required = home;
  }

  function validateForm() {
    const form = $("orderPageForm");
    if (window.FABIS_CATALOG_AUTHENTICATED !== true) {
      $("orderFormStatus").textContent = "No podemos confirmar los precios actuales desde Firebase. Inténtalo nuevamente cuando se restablezca la conexión.";
      return false;
    }
    if (!cart().length) {
      $("orderFormStatus").textContent = "Tu carrito está vacío. Agrega al menos un producto antes de continuar.";
      return false;
    }

    const home = deliveryMethod() === "Entrega a domicilio";
    $("orderAddress").required = home;

    if (!form.reportValidity()) {
      $("orderFormStatus").textContent = "Revisa los campos obligatorios marcados.";
      return false;
    }

    const phoneDigits = field("orderBuyerPhone").replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      $("orderFormStatus").textContent = "Introduce un teléfono válido con entre 7 y 15 dígitos.";
      $("orderBuyerPhone").focus();
      return false;
    }

    if (field("orderDate") < $("orderDate").min) {
      $("orderFormStatus").textContent = "Selecciona una fecha con al menos 72 horas de anticipación.";
      $("orderDate").focus();
      return false;
    }

    $("orderFormStatus").textContent = "";
    return true;
  }

  function buildMessage() {
    const items = cart();
    const method = deliveryMethod();
    const totals = {};
    const lines = [
      "FABI'S CAKE - NUEVO PEDIDO",
      "",
      "DATOS DEL CLIENTE",
      "Nombre: " + field("orderBuyerName"),
      "Teléfono: " + field("orderBuyerPhone"),
      "",
      "DATOS DE LA ENTREGA",
      "Persona que recibe: " + field("orderRecipient"),
      "Fecha: " + field("orderDate"),
      "Hora: " + field("orderTime"),
      "Ciudad/localidad: " + field("orderCity"),
      "Modalidad: " + method
    ];

    if (method === "Entrega a domicilio") {
      lines.push(
        "Dirección: " + field("orderAddress"),
        "Número de vivienda: " + (field("orderHouse") || "No indicado"),
        "Referencias: " + (field("orderReferences") || "No indicadas")
      );
    } else {
      lines.push("Lugar de recogida: Maffo, Contramaestre, Santiago de Cuba.");
    }

    lines.push("", "RESUMEN DE COMPRA");
    items.forEach(item => {
      const quantity = itemQuantity(item);
      const amount = itemAmount(item);
      const currency = item.currency || "CUP";
      const quoted = amount === null;
      const quantityLabel = Number(item.presentationSize) > 0
        ? quantity + " paquete(s) de " + item.presentationSize + " unidades (" + (Number(item.qty) || 0) + " unidades en total)"
        : "Cantidad: " + (Number(item.qty) || 1);

      lines.push(
        "Producto: " + item.name,
        quantityLabel,
        "Precio unitario: " + (quoted ? "Pendiente de cotización" : money(item.price, currency)),
        "Subtotal: " + (quoted ? "A cotizar" : money(amount, currency)),
        ""
      );

      if (!quoted) totals[currency] = (totals[currency] || 0) + amount;
    });

    Object.entries(totals).forEach(([currency, total]) =>
      lines.push("Subtotal " + currency + ": " + money(total, currency))
    );

    lines.push(
      "Entrega: Por confirmar",
      "Total estimado: " + (Object.keys(totals).length
        ? Object.entries(totals).map(([currency, total]) => money(total, currency)).join(" + ")
        : "Pendiente de cotización"),
      "",
      "El precio final y la entrega se confirman con Fabi's Cake."
    );

    return lines.join("\n");
  }

  function sendToWhatsApp(event) {
    if (event) event.preventDefault();
    if (state.sending || !validateForm()) return false;

    state.sending = true;
    const button = $("orderSendButton");
    button.disabled = true;
    button.textContent = "Preparando pedido…";

    const url = "https://api.whatsapp.com/send?phone=" + WHATSAPP_NUMBER + "&text=" + encodeURIComponent(buildMessage());
    const fallback = $("orderWhatsAppFallback");
    fallback.href = url;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.hidden = false;

    // Abrir la conversación mediante el endpoint oficial de envío de WhatsApp.
    // Se conserva el enlace visible como alternativa si el navegador bloquea la ventana.
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    $("orderFormStatus").textContent = opened
      ? "Abriendo la conversación de Fabi's Cake en WhatsApp. Si no se abre, utiliza el enlace de abajo. Tu carrito se conserva."
      : "No se pudo abrir automáticamente. Pulsa el enlace de WhatsApp que aparece debajo para abrir la conversación con Fabi's Cake. Tu carrito se conserva.";

    button.disabled = false;
    button.textContent = "Volver a abrir WhatsApp";
    state.sending = false;
    return false;
  }

  function bind() {
    const form = $("orderPageForm");
    if (!form) return;

    document.querySelectorAll('input[name="orderDelivery"]').forEach(input =>
      input.addEventListener("change", updateDelivery)
    );
    form.addEventListener("submit", sendToWhatsApp);
    form.addEventListener("input", () => {
      $("orderFormStatus").textContent = "";
    });
    form.addEventListener("change", () => {
      $("orderFormStatus").textContent = "";
    });

    const min = new Date();
    min.setDate(min.getDate() + 3);
    $("orderDate").min = [
      min.getFullYear(),
      String(min.getMonth() + 1).padStart(2, "0"),
      String(min.getDate()).padStart(2, "0")
    ].join("-");

    updateDelivery();
    renderSummary();
  }

  window.addEventListener("fc-cart-updated", renderSummary);
  window.FabisOrderSystem = { refresh: renderSummary, submit: sendToWhatsApp };

  document.addEventListener("DOMContentLoaded", bind);
})();
