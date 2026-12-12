/* Fabi's Cake — fichas individuales del catálogo */
(() => {
  "use strict";

  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const categoryNames = {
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

  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const imageUrl = value => typeof window.toWebP === "function" ? window.toWebP(value) : value;
  const formatMoney = value => Number(value || 0).toLocaleString("es");

  const modal = document.createElement("div");
  modal.className = "product-detail-modal";
  modal.id = "productDetailModal";
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="product-detail-backdrop" data-close-detail></div>
    <section class="product-detail-card" role="dialog" aria-modal="true" aria-labelledby="detailProductName">
      <button type="button" class="product-detail-close" data-close-detail aria-label="Cerrar ficha">×</button>
      <div class="product-detail-layout">
        <div class="product-detail-gallery">
          <div class="product-detail-main-image" id="detailMainImageWrap"></div>
          <div class="product-detail-thumbs" id="detailImageThumbs" aria-label="Más fotografías del producto"></div>
        </div>
        <div class="product-detail-info">
          <span class="product-detail-eyebrow">Fabi's Cake · Catálogo</span>
          <h2 id="detailProductName"></h2>
          <div class="product-detail-meta" id="detailProductMeta"></div>
          <p class="product-detail-description" id="detailProductDescription"></p>
          <div class="product-detail-price" id="detailProductPrice"></div>
          <div class="product-detail-status" id="detailProductStatus"></div>
          <div class="product-detail-actions" id="detailProductActions"></div>
          <p class="product-detail-note">¿Tienes alguna pregunta o deseas personalizarlo? Contáctanos y te ayudamos.</p>
        </div>
      </div>
    </section>`;
  document.body.appendChild(modal);

  let activeProduct = null;

  function closeDetail() {
    if (modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("product-detail-open");
  }

  function setMainImage(src, alt) {
    const wrap = document.getElementById("detailMainImageWrap");
    wrap.innerHTML = '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '">';
    modal.querySelectorAll(".product-detail-thumb").forEach(button => {
      button.classList.toggle("active", button.dataset.imageSrc === src);
    });
  }

  function openDetail(row) {
    const product = (window.PRODUCTS || []).find(item => String(item.row) === String(row));
    if (!product) return;
    activeProduct = product;

    document.getElementById("detailProductName").textContent = product.name || "Producto Fabi's Cake";
    const category = Array.isArray(product.cat)
      ? product.cat.map(item => categoryNames[item] || item).join(" · ")
      : (categoryNames[product.cat] || product.cat || "Producto");
    document.getElementById("detailProductMeta").textContent =
      category + (product.unit_label ? " · Presentación: " + product.unit_label : "");
    document.getElementById("detailProductDescription").textContent =
      product.desc || "Consulta con nosotros para conocer más detalles de este producto.";

    const images = [product.img].concat(Array.isArray(product.imagenes) ? product.imagenes : []).filter(Boolean);
    const thumbs = document.getElementById("detailImageThumbs");
    if (images.length) {
      setMainImage(imageUrl(images[0]), product.name || "Producto Fabi's Cake");
      thumbs.innerHTML = images.length > 1 ? images.map((src, index) => {
        const prepared = imageUrl(src);
        return '<button type="button" class="product-detail-thumb ' + (index === 0 ? "active" : "") +
          '" data-image-src="' + escapeHtml(prepared) + '" aria-label="Ver fotografía ' + (index + 1) +
          '"><img src="' + escapeHtml(prepared) + '" alt="" loading="lazy"></button>';
      }).join("") : "";
      thumbs.hidden = images.length < 2;
    } else {
      document.getElementById("detailMainImageWrap").innerHTML =
        '<div class="product-detail-no-image">' + escapeHtml(product.icon || "🎂") + '</div>';
      thumbs.innerHTML = "";
      thumbs.hidden = true;
    }

    document.getElementById("detailProductPrice").textContent = product.unit === "cotizar"
      ? "Precio a consultar"
      : "$" + formatMoney(product.price) + (product.unit === "unidad"
        ? " / " + (product.unit_label || "unidad")
        : " CUP");

    const soldOut = product.estado === "Agotado";
    const status = document.getElementById("detailProductStatus");
    status.textContent = soldOut ? "Agotado" : "Disponible";
    status.className = "product-detail-status" + (soldOut ? " is-sold-out" : "");

    const actions = document.getElementById("detailProductActions");
    if (product.unit === "cotizar") {
      actions.innerHTML = '<button type="button" class="product-detail-wa" data-action="quote">Consultar por WhatsApp</button>';
    } else if (soldOut) {
      actions.innerHTML = '<button type="button" class="product-detail-add" disabled>Producto agotado</button>';
    } else {
      const quantity = product.unit === "unidad"
        ? '<label class="product-detail-quantity">Cantidad <input id="detailQtyInput" type="number" min="1" step="1" value="1"></label>'
        : "";
      actions.innerHTML = quantity +
        '<button type="button" class="product-detail-add" data-action="add">Agregar al carrito</button>' +
        '<button type="button" class="product-detail-wa" data-action="quote">Consultar por WhatsApp</button>';
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("product-detail-open");
    modal.querySelector(".product-detail-close").focus();
  }

  grid.addEventListener("click", event => {
    const thumb = event.target.closest(".product-detail-thumb");
    if (thumb) {
      setMainImage(thumb.dataset.imageSrc, activeProduct && activeProduct.name);
      return;
    }
    if (event.target.closest("button, input, a")) return;
    const card = event.target.closest("[data-product-row]");
    if (card) openDetail(card.dataset.productRow);
  });

  grid.addEventListener("keydown", event => {
    const card = event.target.closest("[data-product-row]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      if (event.target.closest("button, input, a")) return;
      event.preventDefault();
      openDetail(card.dataset.productRow);
    }
  });

  modal.addEventListener("click", event => {
    if (event.target.closest("[data-close-detail]")) {
      closeDetail();
      return;
    }
    const thumb = event.target.closest(".product-detail-thumb");
    if (thumb) {
      setMainImage(thumb.dataset.imageSrc, activeProduct && activeProduct.name);
      return;
    }
    const action = event.target.closest("[data-action]");
    if (!action || !activeProduct) return;
    if (action.dataset.action === "quote" && typeof window.quoteWA === "function") {
      window.quoteWA(activeProduct.name);
    }
    if (action.dataset.action === "add" && typeof window.addToCart === "function") {
      const quantityInput = document.getElementById("detailQtyInput");
      const catalogInput = document.getElementById("qtyinput-" + activeProduct.row);
      if (catalogInput && quantityInput) catalogInput.value = Math.max(1, Math.floor(Number(quantityInput.value) || 1));
      const row = activeProduct.row;
      closeDetail();
      window.addToCart(row);
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDetail();
  });
})();
