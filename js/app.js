/* ===================== CONFIG DEL NEGOCIO ===================== */
const WHATSAPP_NUMBER = "5352076748"; // +53 5 2076748

const CATEGORIES = [
  {id:'all', label:'Todos', sub:[]},
  {id:'destacados', label:'⭐ Destacados', sub:[]},
  {id:'cakes', label:'Cakes', sub:['cakes']},
  {id:'postres', label:'Postres', sub:['postres']},
  {id:'regalos', label:'Regalos', sub:['hombre','mujer','nino','nina']},
  {id:'flores', label:'Flores', sub:['ramos']},
  {id:'combos', label:'Combos', sub:['combos_alimentos','combos_cumple']},
  {id:'celebraciones', label:'Celebraciones', sub:['decoracion','sorpresas']},
];

const ICONS = {
  globos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="7.5" r="4.5"/><circle cx="15.5" cy="10" r="4.5"/><path d="m8.5 12 2 8m5-5 1 5"/></svg>',
  pastel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 18h15"/><path d="M5.5 18v-2.5a6.5 6.5 0 0 1 13 0V18"/><path d="M8 9V5m4 4V3m4 6V5"/></svg>',
  anillos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="13.5" r="3.5"/><circle cx="15" cy="13.5" r="3.5"/></svg>',
  corona: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M4.2 17 5.8 7l3.9 3.3L12 4.5l2.3 5.8L18.2 7l1.6 10"/></svg>',
  bebe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11.5" r="7.5"/><path d="M12 4a2.6 2.6 0 0 0 2.6-2.5M9 12h.01M15 12h.01m-5 3c1.5 1 3.5 1 5 0"/></svg>',
  edificio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="9.5" height="17" rx="1"/><path d="M14.5 9H19v11.5h-4.5M8 7h3m-3 4h3m-3 4h3"/></svg>',
  calendario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15.5" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/></svg>',
  mascara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5c0-3.2 1.6-5.2 8-5.2s8 2 8 5.2-1.6 5.8-8 5.8-8-2.6-8-5.8Z"/><path d="M7 11h3m4 0h3m-7 4h4"/></svg>',
  caramelo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.7 6.8a3.3 3.3 0 1 0 6.6 0M9 15l-1 6m7-6 1 6"/></svg>'
};

const SERVICES = [
  {icon:ICONS.globos, name:'Decoración con globos', desc:'Arcos, columnas y arreglos personalizados para darle vida a tu celebración.', featured:true, img:'assets/products/decoracion-con-globos-sencilla-61.jpg'},
  {icon:ICONS.pastel, name:'Decoración de cumpleaños', desc:'Ambientación completa y personalizada para celebrar un día inolvidable.', featured:true, img:'assets/products/decoracion-interior-set-principal-58.jpg'},
  {icon:ICONS.anillos, name:'Decoración de bodas', desc:'Decoración elegante y romántica diseñada para tu día especial.', featured:true, img:'assets/products/torta-o-pastel-de-15-o-para-bodas-6.jpg'},
  {icon:ICONS.corona, name:'Decoración de XV años', desc:'Creamos una ambientación única para celebrar tus quince años.', featured:true, img:'assets/products/decoracion-de-espacios-grandes-para-15-anos-65.jpg'},
  {icon:ICONS.calendario, name:'Organización de eventos', desc:'Coordinamos cada detalle para que disfrutes tu evento sin preocupaciones.'},
  {icon:ICONS.mascara, name:'Entrega con personajes disfrazados', desc:'Una sorpresa especial para niños y adultos con personajes para tu celebración.'},
  {icon:ICONS.caramelo, name:'Mesa de dulces / Candy Bar', desc:'Una mesa dulce personalizada que combina sabor, decoración y estilo.'},
];

/* ===================== ESTADO ===================== */
let cart = JSON.parse(sessionStorage.getItem('fc_cart') || '[]');
let activeCat = 'all';
function formatPrice(value, currency = 'CUP'){
  const amount = Number(value) || 0;
  const formatted = amount.toLocaleString('es', {
    minimumFractionDigits: currency === 'CUP' ? 0 : 2,
    maximumFractionDigits: 2
  });
  if(currency === 'USD') return '{ sessionStorage.setItem('fc_cart', JSON.stringify(cart)); renderCart(); }

/* ===================== CARGA DEL CATÁLOGO ===================== */
const CATALOG_CACHE_KEY = 'fabiscake_products_cache_v7'; // misma clave que products-loader.js
let catalogReady = false;
let catalogWatchdog = null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function setCatalogNotice(text){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  let n = document.getElementById('catalogNotice');
  if(!text){ if(n) n.remove(); return; }
  if(!n){
    n = document.createElement('div');
    n.id = 'catalogNotice';
    n.setAttribute('role','status');
    n.style.cssText = 'margin:0 0 16px;padding:12px 16px;border-radius:12px;background:rgba(200,140,60,.14);font-size:14px;text-align:center;';
    grid.parentNode.insertBefore(n, grid);
  }
  n.textContent = text;
}
function showCatalogLoading(){
  const el = document.getElementById('productGrid');
  if(el) el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">Cargando catálogo…</p>';
}
function showCatalogError(){
  const el = document.getElementById('productGrid');
  if(!el) return;
  el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 0">' +
    '<p><strong>No pudimos cargar el catálogo.</strong></p>' +
    '<p style="opacity:.7">Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.</p>' +
    '<button type="button" class="quote-btn" onclick="location.reload()">Reintentar</button></div>';
}
function onCatalogData(detail){
  if(detail && Array.isArray(detail.products)) window.PRODUCTS = detail.products;
  catalogReady = true;
  clearTimeout(catalogWatchdog);
  const src = detail && detail.source;
  setCatalogNotice(
    src === 'cache' ? 'Mostrando el último catálogo guardado en tu dispositivo; puede no estar actualizado.' :
    src === 'fallback' ? 'Mostrando un catálogo de respaldo; algunos precios podrían no estar actualizados. Confírmalos por WhatsApp.' : ''
  );
  renderPills();
  renderGrid();
  // Volver a dibujar el carrito con las imágenes recién cargadas.
  renderCart();
}
// Si Firestore no responde (o el script de Firebase está bloqueado en la red
// del visitante) no dejamos "Cargando…" para siempre: caché local → data.js.
function catalogFallbackNow(){
  if(catalogReady) return;
  let list = null;
  try { const c = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || 'null'); if(Array.isArray(c) && c.length) list = c; } catch(_){}
  if(list){ window.PRODUCTS = list; onCatalogData({source:'cache'}); return; }
  if(Array.isArray(window.PRODUCTS) && window.PRODUCTS.length){ onCatalogData({source:'fallback'}); return; }
  showCatalogError();
}

/* ===================== RENDER CATÁLOGO ===================== */
function renderPills(){
  const el = document.getElementById('pills');
  el.innerHTML = CATEGORIES.map(c => `<button type="button" class="pill ${c.id===activeCat?'active':''}" aria-pressed="${c.id===activeCat}" onclick="setCat('${c.id}')">${c.label}</button>`).join('');
}
function setCat(id){ activeCat = id; renderPills(); renderGrid(); }

function money(n){ return n.toLocaleString('es', { maximumFractionDigits: 2 }); }

function matchesCat(p, catId){
  if(catId === 'all') return true;
  if(catId === 'destacados') return !!p.destacado;
  const cat = CATEGORIES.find(c=>c.id===catId);
  const allowed = cat && cat.sub && cat.sub.length ? cat.sub : [catId];
  if(Array.isArray(p.cat)) return p.cat.some(c=>allowed.includes(c));
  return allowed.includes(p.cat);
}

function renderGrid(){
  const el = document.getElementById('productGrid');
  const all = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const list = activeCat==='all' ? all : all.filter(p=>matchesCat(p, activeCat));
  if(!list.length){
    el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">' +
      (all.length ? 'No hay productos en esta categoría por ahora.' : 'Estamos actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos con tu pedido.') + '</p>';
    return;
  }
  el.innerHTML = list.map(p => {
    const name = esc(p.name), desc = esc(p.desc);
    const soldOut = p.estado === 'Agotado';
    const imgSrc = toWebP(p.img);
    const media = p.img
      ? `<div class="card-media" role="img" aria-label="${name}"><img src="${imgSrc}" alt="${name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>`
      : `<div class="card-media">${esc(p.icon)}</div>`;
    if(p.unit === 'cotizar'){
      return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
        ${media}
        <div class="card-body">
          <h3>${name}</h3>
          <p class="card-description">${desc}</p>
        </div>
        <div class="card-footer">
          <span class="price quote">Precio a cotizar</span>
          <button type="button" class="quote-btn" onclick="quoteWA('${String(p.name).replace(/['"\\<>&]/g,"")}')">Cotizar</button>
        </div>
      </div>`;
    }
    const priceLabel = p.unit === 'unidad'
      ? `${formatPrice(p.price, p.currency || 'CUP')} <small>/ ${p.unit_label || 'unidad'}</small>`
      : `${formatPrice(p.price, p.currency || 'CUP')}`;
    const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
    const addControl = soldOut
      ? `<button type="button" class="add-btn" disabled aria-disabled="true" style="opacity:.55;cursor:not-allowed"><span class="add-label">Agotado</span></button>`
      : p.unit === 'unidad'
      ? `<div class="qty-add">
           <input type="number" min="1" value="1" id="qtyinput-${p.row}" class="qty-input" aria-label="Cantidad">
           <button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>
         </div>`
      : `<button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>`;
    return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
      ${media}
      <div class="card-body">
        <h3>${name}</h3>
        <p class="card-description">${desc}</p>
      </div>
      <div class="card-footer">
        <span class="price">${priceLabel}</span>
        ${addControl}
      </div>
    </div>`;
  }).join('');
}

function renderServices(){
  document.getElementById('servicesGrid').innerHTML = SERVICES.map(s => {
    const featured = s.featured ? ' svc-featured' : '';
    const imgSrc = toWebP(s.img);
    const media = s.img ? `<div class="svc-media" role="img" aria-label="${s.name}"><img src="${imgSrc}" alt="${s.name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>` : '';
    return `
    <div class="svc-card${featured}">
      ${media}
      <div class="svc-body">
        <span class="svc-icon">${s.icon}</span>
        <h4>${s.name}</h4>
        <p>${s.desc}</p>
        <a href="#contacto" class="svc-link">Ver servicio <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
  }).join('');
}

/* ===================== CARRITO ===================== */
function addToCart(row, explicitQty){
  const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
  if(!p || p.estado === 'Agotado') return;
  let qtyToAdd = Number.isFinite(Number(explicitQty)) && Number(explicitQty) > 0 ? Math.floor(Number(explicitQty)) : 1;
  if(explicitQty == null && p.unit === 'unidad'){
    const input = document.getElementById(`qtyinput-${row}`);
    if(input){
      qtyToAdd = parseInt(input.value, 10);
      if(!qtyToAdd || qtyToAdd < 1) qtyToAdd = 1;
    }
  }
  const existing = cart.find(i=>String(i.row)===String(p.row));
  if(existing){
    existing.qty += qtyToAdd;
    // Mantener sincronizados los datos visuales del producto en el carrito.
    existing.img = p.img || existing.img || '';
    existing.icon = p.icon || existing.icon || '🎂';
    existing.currency = p.currency || 'CUP';
  } else {
    // Guardar también la imagen permite mostrarla aunque el catálogo tarde
    // en cargar o el usuario vuelva a abrir el carrito en esta sesión.
    cart.push({row:p.row, name:p.name, price:p.price, currency:p.currency || 'CUP', unit:p.unit, qty:qtyToAdd, img:p.img || '', icon:p.icon || '🎂'});
  }
  saveCart();
  openCart();
}
function changeQty(i, delta){
  cart[i].qty += delta;
  if(cart[i].qty<=0) cart.splice(i,1);
  saveCart();
}
function removeItem(i){ cart.splice(i,1); saveCart(); }

function renderCart(){
  document.getElementById('cartCount').textContent = cart.reduce((a,i)=>a+i.qty,0);
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if(cart.length===0){
    body.innerHTML = `<div class="empty-cart">🛒<br>Tu carrito está vacío.<br>Agrega productos del catálogo.</div>`;
    foot.innerHTML = '';
    return;
  }
  let cartUpdated = false;
  body.innerHTML = cart.map((i,idx)=>{
    const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(i.row));
    // Sincronizar la ficha completa: si el catálogo cambió, nombre, precio e
    // imagen deben corresponder al mismo producto, no a datos antiguos del carrito.
    if(p){
      const updates = {name:p.name, price:p.price, currency:p.currency || 'CUP', unit:p.unit, img:p.img || i.img || '', icon:p.icon || i.icon || '🎂'};
      for(const [key,value] of Object.entries(updates)){
        if(i[key] !== value){ i[key] = value; cartUpdated = true; }
      }
    }
    // Usar el mismo archivo de imagen que la tarjeta del catálogo.
    const imgSrc = i.img ? toWebP(i.img) : '';
    const media = imgSrc
      ? `<img src="${esc(imgSrc)}" alt="${esc(i.name)}" loading="lazy" decoding="async">`
      : esc(i.icon || '🎂');
    return `
    <div class="cart-item">
      <div class="ico">${media}</div>
      <div class="meta">
        <h4>${esc(i.name)}</h4>
        <small>${formatPrice(i.price, i.currency || 'CUP')} ${i.unit==='unidad'?'c/u':''}</small>
        <div class="qty-ctrl">
          <button onclick="changeQty(${idx},-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${idx},1)">+</button>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${idx})">Quitar</button>
    </div>`;
  }).join('');
  if(cartUpdated){
    try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(_) {}
  }
  const totalsByCurrency = cart.reduce((totals, item) => {
    const currency = item.currency || 'CUP';
    totals[currency] = (totals[currency] || 0) + item.price * item.qty;
    return totals;
  }, {});
  const totalsHtml = Object.entries(totalsByCurrency).map(([currency, total]) =>
    `<div class="row-total"><b>Total ${currency}</b><b>${formatPrice(total, currency)}</b></div>`
  ).join('');
  foot.innerHTML = `
    <div class="delivery-note"><span class="delivery-note-title">🚚 Entrega a domicilio</span><span class="delivery-note-desc">El costo se calcula según la distancia y se confirma por WhatsApp.</span></div>
    ${totalsHtml}
    <div class="zelle-note">💳 También aceptamos pagos por <b>Zelle</b></div>
    <button class="btn btn-cart-continue" onclick="openOrderModal()">Continuar pedido<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
}

function openCart(){ document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

/* ===================== MODAL DE PEDIDO ===================== */
function openOrderModal(){
  if(cart.length===0){ alert('Agrega al menos un producto al carrito antes de continuar.'); return; }
  closeCart();
  document.getElementById('orderModal').classList.add('open');
  document.getElementById('overlay').classList.add('open');
  const today = new Date(); today.setDate(today.getDate()+3);
  document.getElementById('f_date').min = today.toISOString().split('T')[0];
}
function closeModal(){ document.getElementById('orderModal').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

function sendOrder(e){
  e.preventDefault();
  const name = document.getElementById('f_name').value;
  const phone = document.getElementById('f_phone').value;
  const email = document.getElementById('f_email').value;
  const date = document.getElementById('f_date').value;
  const time = document.getElementById('f_time').value;
  const ampm = document.getElementById('f_ampm').value;
  const address = document.getElementById('f_address').value;
  const city = document.getElementById('f_city').value;
  const eventType = document.getElementById('f_event').value;
  const guests = document.getElementById('f_guests').value;
  const delivery = document.getElementById('f_delivery').value;
  const notes = document.getElementById('f_notes').value;

  const totalsByCurrency = cart.reduce((totals, item) => {
    const currency = item.currency || 'CUP';
    totals[currency] = (totals[currency] || 0) + item.price * item.qty;
    return totals;
  }, {});
  let msg = `Hola, deseo realizar el siguiente pedido en Fabi's Cake:%0A%0A*PRODUCTOS*%0A`;
  cart.forEach(i=>{
    msg += `${i.qty}x ${i.name} ............ ${encodeURIComponent(formatPrice(i.price*i.qty, i.currency || 'CUP'))}%0A`;
  });
  msg += `%0A*TOTALES POR MONEDA*%0A`;
  Object.entries(totalsByCurrency).forEach(([currency, total]) => {
    msg += `Total ${currency}: ${encodeURIComponent(formatPrice(total, currency))}%0A`;
  });
  msg += `%0A`;
  msg += `*DATOS DEL PEDIDO*%0A`;
  msg += `Cliente: ${name}%0A`;
  msg += `Teléfono: ${phone}%0A`;
  if(email) msg += `Correo: ${email}%0A`;
  msg += `Fecha del evento: ${date}%0A`;
  msg += `Hora: ${time} ${ampm}%0A`;
  msg += `Tipo de evento: ${eventType}%0A`;
  if(guests) msg += `Invitados: ${guests}%0A`;
  msg += `Entrega: ${delivery}%0A`;
  msg += `Dirección: ${address}, ${city}%0A`;
  if(notes) msg += `Observaciones: ${notes}%0A`;
  msg += `%0AEsperamos confirmación del pedido. Gracias.`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  cart = []; saveCart(); closeModal();
  return false;
}

function quoteWA(productName){
  const msg = encodeURIComponent(`Hola, me gustaría cotizar: ${productName}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ===================== UI GENERAL ===================== */
function toggleTheme(){
  const body = document.body;
  const isDark = body.getAttribute('data-theme')==='dark';
  body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('fc_theme', isDark ? 'light' : 'dark');
}
function toggleNav(){ document.getElementById('navLinks').classList.toggle('open'); }
function closeNav(){ document.getElementById('navLinks').classList.remove('open'); }

/* ===================== GALERÍA ===================== */
function renderGallery(){
  const galleryImages = [
    {href:'assets/products/cake-premium-12.jpg', title:'Cake Premium', alt:'Cake premium personalizado'},
    {href:'assets/products/torta-o-pastel-de-15-o-para-bodas-6.jpg', title:'Pastel Bodas', alt:'Pastel para bodas o XV años'},
    {href:'assets/products/cake-en-forma-de-corazon-92.jpg', title:'Cake Corazón', alt:'Cake en forma de corazón'},
    {href:'assets/products/cake-rectangular-93.jpg', title:'Cake Rectangular', alt:'Cake rectangular'},
    {href:'assets/products/cake-rectangular-de-2-pisos-14.jpg', title:'Cake 2 Pisos', alt:'Cake rectangular de 2 pisos'},
    {href:'assets/products/decoracion-de-espacios-grandes-para-15-anos-65.jpg', title:'Decoración XV Años', alt:'Decoración de XV años'},
    {href:'assets/products/decoracion-con-globos-sencilla-61.jpg', title:'Decoración Globos', alt:'Decoración con globos'},
    {href:'assets/products/decoracion-interior-set-principal-58.jpg', title:'Decoración Interior', alt:'Decoración interior set principal'},
    {href:'assets/products/ramo-de-novia-52.jpg', title:'Ramo Novia', alt:'Ramo de novia'},
    {href:'assets/products/ramo-de-rosas-eternas-52.jpg', title:'Ramo Rosas Eternas', alt:'Ramo de rosas eternas'},
    {href:'assets/products/ramo-buchon-54.jpg', title:'Ramo Buchón', alt:'Ramo buchón'},
    {href:'assets/products/ancheta-32.jpg', title:'Ancheta', alt:'Ancheta de regalo'},
    {href:'assets/products/ancheta-de-mujer-25.jpg', title:'Ancheta Mujer', alt:'Ancheta para mujer'},
    {href:'assets/products/cesta-presentacion-34.jpg', title:'Cesta Regalo', alt:'Cesta de regalo'},
    {href:'assets/products/cesta-de-confituras-95.jpg', title:'Cesta Confituras', alt:'Cesta de confituras'},
    {href:'assets/products/combo-para-cumpleanos-20-personas-75.jpg', title:'Combo Cumpleaños', alt:'Combo para cumpleaños'},
    {href:'assets/products/sorpresa-con-disfraz-59.jpg', title:'Sorpresa Disfraz', alt:'Sorpresa con disfraz'}
  ];
  const el = document.getElementById('galleryGrid');
  if(!el) return;
  el.innerHTML = galleryImages.map(img => {
    const src = toWebP(img.href);
    return `<a href="${img.href}" target="_blank" data-title="${img.title}"><img src="${src}" loading="lazy" decoding="async" alt="${img.alt}"></a>`;
  }).join('');
}

/* ===================== INIT ===================== */
(function init(){
  const savedTheme = localStorage.getItem('fc_theme');
  if(savedTheme==='dark'){ document.body.setAttribute('data-theme','dark'); document.getElementById('themeBtn').textContent='☀️'; }
  renderPills();
  renderServices();
  renderGallery();
  renderCart();
  initFabWhatsapp();

  // El catálogo se pinta cuando products-loader.js entrega los productos de
  // Firestore (y de nuevo en cada cambio en tiempo real). data.js solo se usa
  // como respaldo, para no mostrar precios viejos mientras se carga.
  showCatalogLoading();
  window.addEventListener('products:ready', (e) => onCatalogData(e.detail));
  window.addEventListener('products:error', () => { if(!catalogReady) catalogFallbackNow(); });
  catalogWatchdog = setTimeout(catalogFallbackNow, 8000);
})();


/* ===================== BOTÓN FLOTANTE WHATSAPP ===================== */
function initFabWhatsapp(){
  const fab = document.getElementById('fabWhatsapp');
  if(!fab) return;
  let tooltipTimeout;
  function showTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity='1'; tip.style.visibility='visible'; }
  }
  function hideTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity=''; tip.style.visibility=''; }
  }
  fab.addEventListener('touchstart', function(){
    showTooltip();
    clearTimeout(tooltipTimeout);
    tooltipTimeout = setTimeout(hideTooltip, 3000);
  }, {passive:true});
  fab.addEventListener('focus', showTooltip);
  fab.addEventListener('blur', hideTooltip);
  fab.addEventListener('mouseleave', hideTooltip);
}

function saveCart(){ sessionStorage.setItem('fc_cart', JSON.stringify(cart)); renderCart(); }

/* ===================== CARGA DEL CATÁLOGO ===================== */
const CATALOG_CACHE_KEY = 'fabiscake_products_cache_v7'; // misma clave que products-loader.js
let catalogReady = false;
let catalogWatchdog = null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function setCatalogNotice(text){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  let n = document.getElementById('catalogNotice');
  if(!text){ if(n) n.remove(); return; }
  if(!n){
    n = document.createElement('div');
    n.id = 'catalogNotice';
    n.setAttribute('role','status');
    n.style.cssText = 'margin:0 0 16px;padding:12px 16px;border-radius:12px;background:rgba(200,140,60,.14);font-size:14px;text-align:center;';
    grid.parentNode.insertBefore(n, grid);
  }
  n.textContent = text;
}
function showCatalogLoading(){
  const el = document.getElementById('productGrid');
  if(el) el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">Cargando catálogo…</p>';
}
function showCatalogError(){
  const el = document.getElementById('productGrid');
  if(!el) return;
  el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 0">' +
    '<p><strong>No pudimos cargar el catálogo.</strong></p>' +
    '<p style="opacity:.7">Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.</p>' +
    '<button type="button" class="quote-btn" onclick="location.reload()">Reintentar</button></div>';
}
function onCatalogData(detail){
  if(detail && Array.isArray(detail.products)) window.PRODUCTS = detail.products;
  catalogReady = true;
  clearTimeout(catalogWatchdog);
  const src = detail && detail.source;
  setCatalogNotice(
    src === 'cache' ? 'Mostrando el último catálogo guardado en tu dispositivo; puede no estar actualizado.' :
    src === 'fallback' ? 'Mostrando un catálogo de respaldo; algunos precios podrían no estar actualizados. Confírmalos por WhatsApp.' : ''
  );
  renderPills();
  renderGrid();
  // Volver a dibujar el carrito con las imágenes recién cargadas.
  renderCart();
}
// Si Firestore no responde (o el script de Firebase está bloqueado en la red
// del visitante) no dejamos "Cargando…" para siempre: caché local → data.js.
function catalogFallbackNow(){
  if(catalogReady) return;
  let list = null;
  try { const c = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || 'null'); if(Array.isArray(c) && c.length) list = c; } catch(_){}
  if(list){ window.PRODUCTS = list; onCatalogData({source:'cache'}); return; }
  if(Array.isArray(window.PRODUCTS) && window.PRODUCTS.length){ onCatalogData({source:'fallback'}); return; }
  showCatalogError();
}

/* ===================== RENDER CATÁLOGO ===================== */
function renderPills(){
  const el = document.getElementById('pills');
  el.innerHTML = CATEGORIES.map(c => `<button type="button" class="pill ${c.id===activeCat?'active':''}" aria-pressed="${c.id===activeCat}" onclick="setCat('${c.id}')">${c.label}</button>`).join('');
}
function setCat(id){ activeCat = id; renderPills(); renderGrid(); }

function money(n){ return n.toLocaleString('es'); }

function matchesCat(p, catId){
  if(catId === 'all') return true;
  if(catId === 'destacados') return !!p.destacado;
  const cat = CATEGORIES.find(c=>c.id===catId);
  const allowed = cat && cat.sub && cat.sub.length ? cat.sub : [catId];
  if(Array.isArray(p.cat)) return p.cat.some(c=>allowed.includes(c));
  return allowed.includes(p.cat);
}

function renderGrid(){
  const el = document.getElementById('productGrid');
  const all = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const list = activeCat==='all' ? all : all.filter(p=>matchesCat(p, activeCat));
  if(!list.length){
    el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">' +
      (all.length ? 'No hay productos en esta categoría por ahora.' : 'Estamos actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos con tu pedido.') + '</p>';
    return;
  }
  el.innerHTML = list.map(p => {
    const name = esc(p.name), desc = esc(p.desc);
    const soldOut = p.estado === 'Agotado';
    const imgSrc = toWebP(p.img);
    const media = p.img
      ? `<div class="card-media" role="img" aria-label="${name}"><img src="${imgSrc}" alt="${name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>`
      : `<div class="card-media">${esc(p.icon)}</div>`;
    if(p.unit === 'cotizar'){
      return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
        ${media}
        <div class="card-body">
          <h3>${name}</h3>
          <p class="card-description">${desc}</p>
        </div>
        <div class="card-footer">
          <span class="price quote">Precio a cotizar</span>
          <button type="button" class="quote-btn" onclick="quoteWA('${String(p.name).replace(/['"\\<>&]/g,"")}')">Cotizar</button>
        </div>
      </div>`;
    }
    const priceLabel = p.unit === 'unidad'
      ? `${formatPrice(p.price)} <small>/ ${p.unit_label || 'unidad'}</small>`
      : `${formatPrice(p.price)}`;
    const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
    const addControl = soldOut
      ? `<button type="button" class="add-btn" disabled aria-disabled="true" style="opacity:.55;cursor:not-allowed"><span class="add-label">Agotado</span></button>`
      : p.unit === 'unidad'
      ? `<div class="qty-add">
           <input type="number" min="1" value="1" id="qtyinput-${p.row}" class="qty-input" aria-label="Cantidad">
           <button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>
         </div>`
      : `<button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>`;
    return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
      ${media}
      <div class="card-body">
        <h3>${name}</h3>
        <p class="card-description">${desc}</p>
      </div>
      <div class="card-footer">
        <span class="price">${priceLabel}</span>
        ${addControl}
      </div>
    </div>`;
  }).join('');
}

function renderServices(){
  document.getElementById('servicesGrid').innerHTML = SERVICES.map(s => {
    const featured = s.featured ? ' svc-featured' : '';
    const imgSrc = toWebP(s.img);
    const media = s.img ? `<div class="svc-media" role="img" aria-label="${s.name}"><img src="${imgSrc}" alt="${s.name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>` : '';
    return `
    <div class="svc-card${featured}">
      ${media}
      <div class="svc-body">
        <span class="svc-icon">${s.icon}</span>
        <h4>${s.name}</h4>
        <p>${s.desc}</p>
        <a href="#contacto" class="svc-link">Ver servicio <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
  }).join('');
}

/* ===================== CARRITO ===================== */
function addToCart(row, explicitQty){
  const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
  if(!p || p.estado === 'Agotado') return;
  let qtyToAdd = Number.isFinite(Number(explicitQty)) && Number(explicitQty) > 0 ? Math.floor(Number(explicitQty)) : 1;
  if(explicitQty == null && p.unit === 'unidad'){
    const input = document.getElementById(`qtyinput-${row}`);
    if(input){
      qtyToAdd = parseInt(input.value, 10);
      if(!qtyToAdd || qtyToAdd < 1) qtyToAdd = 1;
    }
  }
  const existing = cart.find(i=>String(i.row)===String(p.row));
  if(existing){
    existing.qty += qtyToAdd;
    // Mantener sincronizados los datos visuales del producto en el carrito.
    existing.img = p.img || existing.img || '';
    existing.icon = p.icon || existing.icon || '🎂';
  } else {
    // Guardar también la imagen permite mostrarla aunque el catálogo tarde
    // en cargar o el usuario vuelva a abrir el carrito en esta sesión.
    cart.push({row:p.row, name:p.name, price:p.price, unit:p.unit, qty:qtyToAdd, img:p.img || '', icon:p.icon || '🎂'});
  }
  saveCart();
  openCart();
}
function changeQty(i, delta){
  cart[i].qty += delta;
  if(cart[i].qty<=0) cart.splice(i,1);
  saveCart();
}
function removeItem(i){ cart.splice(i,1); saveCart(); }

function renderCart(){
  document.getElementById('cartCount').textContent = cart.reduce((a,i)=>a+i.qty,0);
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if(cart.length===0){
    body.innerHTML = `<div class="empty-cart">🛒<br>Tu carrito está vacío.<br>Agrega productos del catálogo.</div>`;
    foot.innerHTML = '';
    return;
  }
  let cartUpdated = false;
  body.innerHTML = cart.map((i,idx)=>{
    const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(i.row));
    // Sincronizar la ficha completa: si el catálogo cambió, nombre, precio e
    // imagen deben corresponder al mismo producto, no a datos antiguos del carrito.
    if(p){
      const updates = {name:p.name, price:p.price, unit:p.unit, img:p.img || i.img || '', icon:p.icon || i.icon || '🎂'};
      for(const [key,value] of Object.entries(updates)){
        if(i[key] !== value){ i[key] = value; cartUpdated = true; }
      }
    }
    // Usar el mismo archivo de imagen que la tarjeta del catálogo.
    const imgSrc = i.img ? toWebP(i.img) : '';
    const media = imgSrc
      ? `<img src="${esc(imgSrc)}" alt="${esc(i.name)}" loading="lazy" decoding="async">`
      : esc(i.icon || '🎂');
    return `
    <div class="cart-item">
      <div class="ico">${media}</div>
      <div class="meta">
        <h4>${esc(i.name)}</h4>
        <small>${formatPrice(i.price)} ${i.unit==='unidad'?'c/u':''}</small>
        <div class="qty-ctrl">
          <button onclick="changeQty(${idx},-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${idx},1)">+</button>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${idx})">Quitar</button>
    </div>`;
  }).join('');
  if(cartUpdated){
    try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(_) {}
  }
  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  foot.innerHTML = `
    <div class="row-total"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="delivery-note"><span class="delivery-note-title">🚚 Entrega a domicilio</span><span class="delivery-note-desc">El costo se calcula según la distancia y se confirma por WhatsApp.</span></div>
    <div class="row-total"><b>Total</b><b>${formatPrice(subtotal)}</b></div>
    <div class="zelle-note">💳 También aceptamos pagos por <b>Zelle</b></div>
    <button class="btn btn-cart-continue" onclick="openOrderModal()">Continuar pedido<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
}

function openCart(){ document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

/* ===================== MODAL DE PEDIDO ===================== */
function openOrderModal(){
  if(cart.length===0){ alert('Agrega al menos un producto al carrito antes de continuar.'); return; }
  closeCart();
  document.getElementById('orderModal').classList.add('open');
  document.getElementById('overlay').classList.add('open');
  const today = new Date(); today.setDate(today.getDate()+3);
  document.getElementById('f_date').min = today.toISOString().split('T')[0];
}
function closeModal(){ document.getElementById('orderModal').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

function sendOrder(e){
  e.preventDefault();
  const name = document.getElementById('f_name').value;
  const phone = document.getElementById('f_phone').value;
  const email = document.getElementById('f_email').value;
  const date = document.getElementById('f_date').value;
  const time = document.getElementById('f_time').value;
  const ampm = document.getElementById('f_ampm').value;
  const address = document.getElementById('f_address').value;
  const city = document.getElementById('f_city').value;
  const eventType = document.getElementById('f_event').value;
  const guests = document.getElementById('f_guests').value;
  const delivery = document.getElementById('f_delivery').value;
  const notes = document.getElementById('f_notes').value;

  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  let msg = `Hola, deseo realizar el siguiente pedido en Fabi's Cake:%0A%0A*PRODUCTOS*%0A`;
  cart.forEach(i=>{
    msg += `${i.qty}x ${i.name} ............ ${encodeURIComponent(formatPrice(i.price*i.qty))}%0A`;
  });
  msg += `%0A*TOTAL: ${encodeURIComponent(formatPrice(subtotal))}*%0A%0A`;
  msg += `*DATOS DEL PEDIDO*%0A`;
  msg += `Cliente: ${name}%0A`;
  msg += `Teléfono: ${phone}%0A`;
  if(email) msg += `Correo: ${email}%0A`;
  msg += `Fecha del evento: ${date}%0A`;
  msg += `Hora: ${time} ${ampm}%0A`;
  msg += `Tipo de evento: ${eventType}%0A`;
  if(guests) msg += `Invitados: ${guests}%0A`;
  msg += `Entrega: ${delivery}%0A`;
  msg += `Dirección: ${address}, ${city}%0A`;
  if(notes) msg += `Observaciones: ${notes}%0A`;
  msg += `%0AEsperamos confirmación del pedido. Gracias.`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  cart = []; saveCart(); closeModal();
  return false;
}

function quoteWA(productName){
  const msg = encodeURIComponent(`Hola, me gustaría cotizar: ${productName}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ===================== UI GENERAL ===================== */
function toggleTheme(){
  const body = document.body;
  const isDark = body.getAttribute('data-theme')==='dark';
  body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('fc_theme', isDark ? 'light' : 'dark');
}
function toggleNav(){ document.getElementById('navLinks').classList.toggle('open'); }
function closeNav(){ document.getElementById('navLinks').classList.remove('open'); }

/* ===================== GALERÍA ===================== */
function renderGallery(){
  const galleryImages = [
    {href:'assets/products/cake-premium-12.jpg', title:'Cake Premium', alt:'Cake premium personalizado'},
    {href:'assets/products/torta-o-pastel-de-15-o-para-bodas-6.jpg', title:'Pastel Bodas', alt:'Pastel para bodas o XV años'},
    {href:'assets/products/cake-en-forma-de-corazon-92.jpg', title:'Cake Corazón', alt:'Cake en forma de corazón'},
    {href:'assets/products/cake-rectangular-93.jpg', title:'Cake Rectangular', alt:'Cake rectangular'},
    {href:'assets/products/cake-rectangular-de-2-pisos-14.jpg', title:'Cake 2 Pisos', alt:'Cake rectangular de 2 pisos'},
    {href:'assets/products/decoracion-de-espacios-grandes-para-15-anos-65.jpg', title:'Decoración XV Años', alt:'Decoración de XV años'},
    {href:'assets/products/decoracion-con-globos-sencilla-61.jpg', title:'Decoración Globos', alt:'Decoración con globos'},
    {href:'assets/products/decoracion-interior-set-principal-58.jpg', title:'Decoración Interior', alt:'Decoración interior set principal'},
    {href:'assets/products/ramo-de-novia-52.jpg', title:'Ramo Novia', alt:'Ramo de novia'},
    {href:'assets/products/ramo-de-rosas-eternas-52.jpg', title:'Ramo Rosas Eternas', alt:'Ramo de rosas eternas'},
    {href:'assets/products/ramo-buchon-54.jpg', title:'Ramo Buchón', alt:'Ramo buchón'},
    {href:'assets/products/ancheta-32.jpg', title:'Ancheta', alt:'Ancheta de regalo'},
    {href:'assets/products/ancheta-de-mujer-25.jpg', title:'Ancheta Mujer', alt:'Ancheta para mujer'},
    {href:'assets/products/cesta-presentacion-34.jpg', title:'Cesta Regalo', alt:'Cesta de regalo'},
    {href:'assets/products/cesta-de-confituras-95.jpg', title:'Cesta Confituras', alt:'Cesta de confituras'},
    {href:'assets/products/combo-para-cumpleanos-20-personas-75.jpg', title:'Combo Cumpleaños', alt:'Combo para cumpleaños'},
    {href:'assets/products/sorpresa-con-disfraz-59.jpg', title:'Sorpresa Disfraz', alt:'Sorpresa con disfraz'}
  ];
  const el = document.getElementById('galleryGrid');
  if(!el) return;
  el.innerHTML = galleryImages.map(img => {
    const src = toWebP(img.href);
    return `<a href="${img.href}" target="_blank" data-title="${img.title}"><img src="${src}" loading="lazy" decoding="async" alt="${img.alt}"></a>`;
  }).join('');
}

/* ===================== INIT ===================== */
(function init(){
  const savedTheme = localStorage.getItem('fc_theme');
  if(savedTheme==='dark'){ document.body.setAttribute('data-theme','dark'); document.getElementById('themeBtn').textContent='☀️'; }
  renderPills();
  renderServices();
  renderGallery();
  renderCart();
  initFabWhatsapp();

  // El catálogo se pinta cuando products-loader.js entrega los productos de
  // Firestore (y de nuevo en cada cambio en tiempo real). data.js solo se usa
  // como respaldo, para no mostrar precios viejos mientras se carga.
  showCatalogLoading();
  window.addEventListener('products:ready', (e) => onCatalogData(e.detail));
  window.addEventListener('products:error', () => { if(!catalogReady) catalogFallbackNow(); });
  catalogWatchdog = setTimeout(catalogFallbackNow, 8000);
})();


/* ===================== BOTÓN FLOTANTE WHATSAPP ===================== */
function initFabWhatsapp(){
  const fab = document.getElementById('fabWhatsapp');
  if(!fab) return;
  let tooltipTimeout;
  function showTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity='1'; tip.style.visibility='visible'; }
  }
  function hideTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity=''; tip.style.visibility=''; }
  }
  fab.addEventListener('touchstart', function(){
    showTooltip();
    clearTimeout(tooltipTimeout);
    tooltipTimeout = setTimeout(hideTooltip, 3000);
  }, {passive:true});
  fab.addEventListener('focus', showTooltip);
  fab.addEventListener('blur', hideTooltip);
  fab.addEventListener('mouseleave', hideTooltip);
}
 + formatted;
  if(currency === 'EUR') return formatted + ' €';
  return formatted + ' CUP';
}

function saveCart(){ sessionStorage.setItem('fc_cart', JSON.stringify(cart)); renderCart(); }

/* ===================== CARGA DEL CATÁLOGO ===================== */
const CATALOG_CACHE_KEY = 'fabiscake_products_cache_v7'; // misma clave que products-loader.js
let catalogReady = false;
let catalogWatchdog = null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function setCatalogNotice(text){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  let n = document.getElementById('catalogNotice');
  if(!text){ if(n) n.remove(); return; }
  if(!n){
    n = document.createElement('div');
    n.id = 'catalogNotice';
    n.setAttribute('role','status');
    n.style.cssText = 'margin:0 0 16px;padding:12px 16px;border-radius:12px;background:rgba(200,140,60,.14);font-size:14px;text-align:center;';
    grid.parentNode.insertBefore(n, grid);
  }
  n.textContent = text;
}
function showCatalogLoading(){
  const el = document.getElementById('productGrid');
  if(el) el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">Cargando catálogo…</p>';
}
function showCatalogError(){
  const el = document.getElementById('productGrid');
  if(!el) return;
  el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 0">' +
    '<p><strong>No pudimos cargar el catálogo.</strong></p>' +
    '<p style="opacity:.7">Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.</p>' +
    '<button type="button" class="quote-btn" onclick="location.reload()">Reintentar</button></div>';
}
function onCatalogData(detail){
  if(detail && Array.isArray(detail.products)) window.PRODUCTS = detail.products;
  catalogReady = true;
  clearTimeout(catalogWatchdog);
  const src = detail && detail.source;
  setCatalogNotice(
    src === 'cache' ? 'Mostrando el último catálogo guardado en tu dispositivo; puede no estar actualizado.' :
    src === 'fallback' ? 'Mostrando un catálogo de respaldo; algunos precios podrían no estar actualizados. Confírmalos por WhatsApp.' : ''
  );
  renderPills();
  renderGrid();
  // Volver a dibujar el carrito con las imágenes recién cargadas.
  renderCart();
}
// Si Firestore no responde (o el script de Firebase está bloqueado en la red
// del visitante) no dejamos "Cargando…" para siempre: caché local → data.js.
function catalogFallbackNow(){
  if(catalogReady) return;
  let list = null;
  try { const c = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || 'null'); if(Array.isArray(c) && c.length) list = c; } catch(_){}
  if(list){ window.PRODUCTS = list; onCatalogData({source:'cache'}); return; }
  if(Array.isArray(window.PRODUCTS) && window.PRODUCTS.length){ onCatalogData({source:'fallback'}); return; }
  showCatalogError();
}

/* ===================== RENDER CATÁLOGO ===================== */
function renderPills(){
  const el = document.getElementById('pills');
  el.innerHTML = CATEGORIES.map(c => `<button type="button" class="pill ${c.id===activeCat?'active':''}" aria-pressed="${c.id===activeCat}" onclick="setCat('${c.id}')">${c.label}</button>`).join('');
}
function setCat(id){ activeCat = id; renderPills(); renderGrid(); }

function money(n){ return n.toLocaleString('es', { maximumFractionDigits: (currencySettings.displayCurrency === 'CUP' ? 0 : 2) }); }

function matchesCat(p, catId){
  if(catId === 'all') return true;
  if(catId === 'destacados') return !!p.destacado;
  const cat = CATEGORIES.find(c=>c.id===catId);
  const allowed = cat && cat.sub && cat.sub.length ? cat.sub : [catId];
  if(Array.isArray(p.cat)) return p.cat.some(c=>allowed.includes(c));
  return allowed.includes(p.cat);
}

function renderGrid(){
  const el = document.getElementById('productGrid');
  const all = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const list = activeCat==='all' ? all : all.filter(p=>matchesCat(p, activeCat));
  if(!list.length){
    el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">' +
      (all.length ? 'No hay productos en esta categoría por ahora.' : 'Estamos actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos con tu pedido.') + '</p>';
    return;
  }
  el.innerHTML = list.map(p => {
    const name = esc(p.name), desc = esc(p.desc);
    const soldOut = p.estado === 'Agotado';
    const imgSrc = toWebP(p.img);
    const media = p.img
      ? `<div class="card-media" role="img" aria-label="${name}"><img src="${imgSrc}" alt="${name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>`
      : `<div class="card-media">${esc(p.icon)}</div>`;
    if(p.unit === 'cotizar'){
      return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
        ${media}
        <div class="card-body">
          <h3>${name}</h3>
          <p class="card-description">${desc}</p>
        </div>
        <div class="card-footer">
          <span class="price quote">Precio a cotizar</span>
          <button type="button" class="quote-btn" onclick="quoteWA('${String(p.name).replace(/['"\\<>&]/g,"")}')">Cotizar</button>
        </div>
      </div>`;
    }
    const priceLabel = p.unit === 'unidad'
      ? `${formatPrice(p.price)} <small>/ ${p.unit_label || 'unidad'}</small>`
      : `${formatPrice(p.price)}`;
    const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
    const addControl = soldOut
      ? `<button type="button" class="add-btn" disabled aria-disabled="true" style="opacity:.55;cursor:not-allowed"><span class="add-label">Agotado</span></button>`
      : p.unit === 'unidad'
      ? `<div class="qty-add">
           <input type="number" min="1" value="1" id="qtyinput-${p.row}" class="qty-input" aria-label="Cantidad">
           <button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>
         </div>`
      : `<button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>`;
    return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
      ${media}
      <div class="card-body">
        <h3>${name}</h3>
        <p class="card-description">${desc}</p>
      </div>
      <div class="card-footer">
        <span class="price">${priceLabel}</span>
        ${addControl}
      </div>
    </div>`;
  }).join('');
}

function renderServices(){
  document.getElementById('servicesGrid').innerHTML = SERVICES.map(s => {
    const featured = s.featured ? ' svc-featured' : '';
    const imgSrc = toWebP(s.img);
    const media = s.img ? `<div class="svc-media" role="img" aria-label="${s.name}"><img src="${imgSrc}" alt="${s.name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>` : '';
    return `
    <div class="svc-card${featured}">
      ${media}
      <div class="svc-body">
        <span class="svc-icon">${s.icon}</span>
        <h4>${s.name}</h4>
        <p>${s.desc}</p>
        <a href="#contacto" class="svc-link">Ver servicio <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
  }).join('');
}

/* ===================== CARRITO ===================== */
function addToCart(row, explicitQty){
  const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
  if(!p || p.estado === 'Agotado') return;
  let qtyToAdd = Number.isFinite(Number(explicitQty)) && Number(explicitQty) > 0 ? Math.floor(Number(explicitQty)) : 1;
  if(explicitQty == null && p.unit === 'unidad'){
    const input = document.getElementById(`qtyinput-${row}`);
    if(input){
      qtyToAdd = parseInt(input.value, 10);
      if(!qtyToAdd || qtyToAdd < 1) qtyToAdd = 1;
    }
  }
  const existing = cart.find(i=>String(i.row)===String(p.row));
  if(existing){
    existing.qty += qtyToAdd;
    // Mantener sincronizados los datos visuales del producto en el carrito.
    existing.img = p.img || existing.img || '';
    existing.icon = p.icon || existing.icon || '🎂';
  } else {
    // Guardar también la imagen permite mostrarla aunque el catálogo tarde
    // en cargar o el usuario vuelva a abrir el carrito en esta sesión.
    cart.push({row:p.row, name:p.name, price:p.price, unit:p.unit, qty:qtyToAdd, img:p.img || '', icon:p.icon || '🎂'});
  }
  saveCart();
  openCart();
}
function changeQty(i, delta){
  cart[i].qty += delta;
  if(cart[i].qty<=0) cart.splice(i,1);
  saveCart();
}
function removeItem(i){ cart.splice(i,1); saveCart(); }

function renderCart(){
  document.getElementById('cartCount').textContent = cart.reduce((a,i)=>a+i.qty,0);
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if(cart.length===0){
    body.innerHTML = `<div class="empty-cart">🛒<br>Tu carrito está vacío.<br>Agrega productos del catálogo.</div>`;
    foot.innerHTML = '';
    return;
  }
  let cartUpdated = false;
  body.innerHTML = cart.map((i,idx)=>{
    const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(i.row));
    // Sincronizar la ficha completa: si el catálogo cambió, nombre, precio e
    // imagen deben corresponder al mismo producto, no a datos antiguos del carrito.
    if(p){
      const updates = {name:p.name, price:p.price, unit:p.unit, img:p.img || i.img || '', icon:p.icon || i.icon || '🎂'};
      for(const [key,value] of Object.entries(updates)){
        if(i[key] !== value){ i[key] = value; cartUpdated = true; }
      }
    }
    // Usar el mismo archivo de imagen que la tarjeta del catálogo.
    const imgSrc = i.img ? toWebP(i.img) : '';
    const media = imgSrc
      ? `<img src="${esc(imgSrc)}" alt="${esc(i.name)}" loading="lazy" decoding="async">`
      : esc(i.icon || '🎂');
    return `
    <div class="cart-item">
      <div class="ico">${media}</div>
      <div class="meta">
        <h4>${esc(i.name)}</h4>
        <small>${formatPrice(i.price)} ${i.unit==='unidad'?'c/u':''}</small>
        <div class="qty-ctrl">
          <button onclick="changeQty(${idx},-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${idx},1)">+</button>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${idx})">Quitar</button>
    </div>`;
  }).join('');
  if(cartUpdated){
    try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(_) {}
  }
  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  foot.innerHTML = `
    <div class="row-total"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="delivery-note"><span class="delivery-note-title">🚚 Entrega a domicilio</span><span class="delivery-note-desc">El costo se calcula según la distancia y se confirma por WhatsApp.</span></div>
    <div class="row-total"><b>Total</b><b>${formatPrice(subtotal)}</b></div>
    <div class="zelle-note">💳 También aceptamos pagos por <b>Zelle</b></div>
    <button class="btn btn-cart-continue" onclick="openOrderModal()">Continuar pedido<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
}

function openCart(){ document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

/* ===================== MODAL DE PEDIDO ===================== */
function openOrderModal(){
  if(cart.length===0){ alert('Agrega al menos un producto al carrito antes de continuar.'); return; }
  closeCart();
  document.getElementById('orderModal').classList.add('open');
  document.getElementById('overlay').classList.add('open');
  const today = new Date(); today.setDate(today.getDate()+3);
  document.getElementById('f_date').min = today.toISOString().split('T')[0];
}
function closeModal(){ document.getElementById('orderModal').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

function sendOrder(e){
  e.preventDefault();
  const name = document.getElementById('f_name').value;
  const phone = document.getElementById('f_phone').value;
  const email = document.getElementById('f_email').value;
  const date = document.getElementById('f_date').value;
  const time = document.getElementById('f_time').value;
  const ampm = document.getElementById('f_ampm').value;
  const address = document.getElementById('f_address').value;
  const city = document.getElementById('f_city').value;
  const eventType = document.getElementById('f_event').value;
  const guests = document.getElementById('f_guests').value;
  const delivery = document.getElementById('f_delivery').value;
  const notes = document.getElementById('f_notes').value;

  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  let msg = `Hola, deseo realizar el siguiente pedido en Fabi's Cake:%0A%0A*PRODUCTOS*%0A`;
  cart.forEach(i=>{
    msg += `${i.qty}x ${i.name} ............ ${encodeURIComponent(formatPrice(i.price*i.qty))}%0A`;
  });
  msg += `%0A*TOTAL: ${encodeURIComponent(formatPrice(subtotal))}*%0A%0A`;
  msg += `*DATOS DEL PEDIDO*%0A`;
  msg += `Cliente: ${name}%0A`;
  msg += `Teléfono: ${phone}%0A`;
  if(email) msg += `Correo: ${email}%0A`;
  msg += `Fecha del evento: ${date}%0A`;
  msg += `Hora: ${time} ${ampm}%0A`;
  msg += `Tipo de evento: ${eventType}%0A`;
  if(guests) msg += `Invitados: ${guests}%0A`;
  msg += `Entrega: ${delivery}%0A`;
  msg += `Dirección: ${address}, ${city}%0A`;
  if(notes) msg += `Observaciones: ${notes}%0A`;
  msg += `%0AEsperamos confirmación del pedido. Gracias.`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  cart = []; saveCart(); closeModal();
  return false;
}

function quoteWA(productName){
  const msg = encodeURIComponent(`Hola, me gustaría cotizar: ${productName}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ===================== UI GENERAL ===================== */
function toggleTheme(){
  const body = document.body;
  const isDark = body.getAttribute('data-theme')==='dark';
  body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('fc_theme', isDark ? 'light' : 'dark');
}
function toggleNav(){ document.getElementById('navLinks').classList.toggle('open'); }
function closeNav(){ document.getElementById('navLinks').classList.remove('open'); }

/* ===================== GALERÍA ===================== */
function renderGallery(){
  const galleryImages = [
    {href:'assets/products/cake-premium-12.jpg', title:'Cake Premium', alt:'Cake premium personalizado'},
    {href:'assets/products/torta-o-pastel-de-15-o-para-bodas-6.jpg', title:'Pastel Bodas', alt:'Pastel para bodas o XV años'},
    {href:'assets/products/cake-en-forma-de-corazon-92.jpg', title:'Cake Corazón', alt:'Cake en forma de corazón'},
    {href:'assets/products/cake-rectangular-93.jpg', title:'Cake Rectangular', alt:'Cake rectangular'},
    {href:'assets/products/cake-rectangular-de-2-pisos-14.jpg', title:'Cake 2 Pisos', alt:'Cake rectangular de 2 pisos'},
    {href:'assets/products/decoracion-de-espacios-grandes-para-15-anos-65.jpg', title:'Decoración XV Años', alt:'Decoración de XV años'},
    {href:'assets/products/decoracion-con-globos-sencilla-61.jpg', title:'Decoración Globos', alt:'Decoración con globos'},
    {href:'assets/products/decoracion-interior-set-principal-58.jpg', title:'Decoración Interior', alt:'Decoración interior set principal'},
    {href:'assets/products/ramo-de-novia-52.jpg', title:'Ramo Novia', alt:'Ramo de novia'},
    {href:'assets/products/ramo-de-rosas-eternas-52.jpg', title:'Ramo Rosas Eternas', alt:'Ramo de rosas eternas'},
    {href:'assets/products/ramo-buchon-54.jpg', title:'Ramo Buchón', alt:'Ramo buchón'},
    {href:'assets/products/ancheta-32.jpg', title:'Ancheta', alt:'Ancheta de regalo'},
    {href:'assets/products/ancheta-de-mujer-25.jpg', title:'Ancheta Mujer', alt:'Ancheta para mujer'},
    {href:'assets/products/cesta-presentacion-34.jpg', title:'Cesta Regalo', alt:'Cesta de regalo'},
    {href:'assets/products/cesta-de-confituras-95.jpg', title:'Cesta Confituras', alt:'Cesta de confituras'},
    {href:'assets/products/combo-para-cumpleanos-20-personas-75.jpg', title:'Combo Cumpleaños', alt:'Combo para cumpleaños'},
    {href:'assets/products/sorpresa-con-disfraz-59.jpg', title:'Sorpresa Disfraz', alt:'Sorpresa con disfraz'}
  ];
  const el = document.getElementById('galleryGrid');
  if(!el) return;
  el.innerHTML = galleryImages.map(img => {
    const src = toWebP(img.href);
    return `<a href="${img.href}" target="_blank" data-title="${img.title}"><img src="${src}" loading="lazy" decoding="async" alt="${img.alt}"></a>`;
  }).join('');
}

/* ===================== INIT ===================== */
(function init(){
  const savedTheme = localStorage.getItem('fc_theme');
  if(savedTheme==='dark'){ document.body.setAttribute('data-theme','dark'); document.getElementById('themeBtn').textContent='☀️'; }
  renderPills();
  renderServices();
  renderGallery();
  renderCart();
  initFabWhatsapp();

  // El catálogo se pinta cuando products-loader.js entrega los productos de
  // Firestore (y de nuevo en cada cambio en tiempo real). data.js solo se usa
  // como respaldo, para no mostrar precios viejos mientras se carga.
  showCatalogLoading();
  window.addEventListener('products:ready', (e) => onCatalogData(e.detail));
  window.addEventListener('currency:ready', (e) => {
    const cfg = e.detail || {};
    currencySettings = { displayCurrency: ['CUP','USD','EUR'].includes(cfg.displayCurrency) ? cfg.displayCurrency : 'CUP', usdRate: Number(cfg.usdRate) || 0, eurRate: Number(cfg.eurRate) || 0 };
    if(currencySettings.displayCurrency === 'USD' && currencySettings.usdRate <= 0) currencySettings.displayCurrency = 'CUP';
    if(currencySettings.displayCurrency === 'EUR' && currencySettings.eurRate <= 0) currencySettings.displayCurrency = 'CUP';
    renderGrid(); renderCart();
  });
  window.addEventListener('products:error', () => { if(!catalogReady) catalogFallbackNow(); });
  catalogWatchdog = setTimeout(catalogFallbackNow, 8000);
})();


/* ===================== BOTÓN FLOTANTE WHATSAPP ===================== */
function initFabWhatsapp(){
  const fab = document.getElementById('fabWhatsapp');
  if(!fab) return;
  let tooltipTimeout;
  function showTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity='1'; tip.style.visibility='visible'; }
  }
  function hideTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity=''; tip.style.visibility=''; }
  }
  fab.addEventListener('touchstart', function(){
    showTooltip();
    clearTimeout(tooltipTimeout);
    tooltipTimeout = setTimeout(hideTooltip, 3000);
  }, {passive:true});
  fab.addEventListener('focus', showTooltip);
  fab.addEventListener('blur', hideTooltip);
  fab.addEventListener('mouseleave', hideTooltip);
}
 + money(converted) + ' ' + currency;
}

function saveCart(){ sessionStorage.setItem('fc_cart', JSON.stringify(cart)); renderCart(); }

/* ===================== CARGA DEL CATÁLOGO ===================== */
const CATALOG_CACHE_KEY = 'fabiscake_products_cache_v7'; // misma clave que products-loader.js
let catalogReady = false;
let catalogWatchdog = null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function setCatalogNotice(text){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  let n = document.getElementById('catalogNotice');
  if(!text){ if(n) n.remove(); return; }
  if(!n){
    n = document.createElement('div');
    n.id = 'catalogNotice';
    n.setAttribute('role','status');
    n.style.cssText = 'margin:0 0 16px;padding:12px 16px;border-radius:12px;background:rgba(200,140,60,.14);font-size:14px;text-align:center;';
    grid.parentNode.insertBefore(n, grid);
  }
  n.textContent = text;
}
function showCatalogLoading(){
  const el = document.getElementById('productGrid');
  if(el) el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">Cargando catálogo…</p>';
}
function showCatalogError(){
  const el = document.getElementById('productGrid');
  if(!el) return;
  el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 0">' +
    '<p><strong>No pudimos cargar el catálogo.</strong></p>' +
    '<p style="opacity:.7">Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.</p>' +
    '<button type="button" class="quote-btn" onclick="location.reload()">Reintentar</button></div>';
}
function onCatalogData(detail){
  if(detail && Array.isArray(detail.products)) window.PRODUCTS = detail.products;
  catalogReady = true;
  clearTimeout(catalogWatchdog);
  const src = detail && detail.source;
  setCatalogNotice(
    src === 'cache' ? 'Mostrando el último catálogo guardado en tu dispositivo; puede no estar actualizado.' :
    src === 'fallback' ? 'Mostrando un catálogo de respaldo; algunos precios podrían no estar actualizados. Confírmalos por WhatsApp.' : ''
  );
  renderPills();
  renderGrid();
  // Volver a dibujar el carrito con las imágenes recién cargadas.
  renderCart();
}
// Si Firestore no responde (o el script de Firebase está bloqueado en la red
// del visitante) no dejamos "Cargando…" para siempre: caché local → data.js.
function catalogFallbackNow(){
  if(catalogReady) return;
  let list = null;
  try { const c = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || 'null'); if(Array.isArray(c) && c.length) list = c; } catch(_){}
  if(list){ window.PRODUCTS = list; onCatalogData({source:'cache'}); return; }
  if(Array.isArray(window.PRODUCTS) && window.PRODUCTS.length){ onCatalogData({source:'fallback'}); return; }
  showCatalogError();
}

/* ===================== RENDER CATÁLOGO ===================== */
function renderPills(){
  const el = document.getElementById('pills');
  el.innerHTML = CATEGORIES.map(c => `<button type="button" class="pill ${c.id===activeCat?'active':''}" aria-pressed="${c.id===activeCat}" onclick="setCat('${c.id}')">${c.label}</button>`).join('');
}
function setCat(id){ activeCat = id; renderPills(); renderGrid(); }

function money(n){ return n.toLocaleString('es'); }

function matchesCat(p, catId){
  if(catId === 'all') return true;
  if(catId === 'destacados') return !!p.destacado;
  const cat = CATEGORIES.find(c=>c.id===catId);
  const allowed = cat && cat.sub && cat.sub.length ? cat.sub : [catId];
  if(Array.isArray(p.cat)) return p.cat.some(c=>allowed.includes(c));
  return allowed.includes(p.cat);
}

function renderGrid(){
  const el = document.getElementById('productGrid');
  const all = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const list = activeCat==='all' ? all : all.filter(p=>matchesCat(p, activeCat));
  if(!list.length){
    el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">' +
      (all.length ? 'No hay productos en esta categoría por ahora.' : 'Estamos actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos con tu pedido.') + '</p>';
    return;
  }
  el.innerHTML = list.map(p => {
    const name = esc(p.name), desc = esc(p.desc);
    const soldOut = p.estado === 'Agotado';
    const imgSrc = toWebP(p.img);
    const media = p.img
      ? `<div class="card-media" role="img" aria-label="${name}"><img src="${imgSrc}" alt="${name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>`
      : `<div class="card-media">${esc(p.icon)}</div>`;
    if(p.unit === 'cotizar'){
      return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
        ${media}
        <div class="card-body">
          <h3>${name}</h3>
          <p class="card-description">${desc}</p>
        </div>
        <div class="card-footer">
          <span class="price quote">Precio a cotizar</span>
          <button type="button" class="quote-btn" onclick="quoteWA('${String(p.name).replace(/['"\\<>&]/g,"")}')">Cotizar</button>
        </div>
      </div>`;
    }
    const priceLabel = p.unit === 'unidad'
      ? `${formatPrice(p.price)} <small>/ ${p.unit_label || 'unidad'}</small>`
      : `${formatPrice(p.price)}`;
    const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
    const addControl = soldOut
      ? `<button type="button" class="add-btn" disabled aria-disabled="true" style="opacity:.55;cursor:not-allowed"><span class="add-label">Agotado</span></button>`
      : p.unit === 'unidad'
      ? `<div class="qty-add">
           <input type="number" min="1" value="1" id="qtyinput-${p.row}" class="qty-input" aria-label="Cantidad">
           <button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>
         </div>`
      : `<button type="button" class="add-btn" onclick="addToCart('${p.row}')"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>`;
    return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
      ${media}
      <div class="card-body">
        <h3>${name}</h3>
        <p class="card-description">${desc}</p>
      </div>
      <div class="card-footer">
        <span class="price">${priceLabel}</span>
        ${addControl}
      </div>
    </div>`;
  }).join('');
}

function renderServices(){
  document.getElementById('servicesGrid').innerHTML = SERVICES.map(s => {
    const featured = s.featured ? ' svc-featured' : '';
    const imgSrc = toWebP(s.img);
    const media = s.img ? `<div class="svc-media" role="img" aria-label="${s.name}"><img src="${imgSrc}" alt="${s.name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>` : '';
    return `
    <div class="svc-card${featured}">
      ${media}
      <div class="svc-body">
        <span class="svc-icon">${s.icon}</span>
        <h4>${s.name}</h4>
        <p>${s.desc}</p>
        <a href="#contacto" class="svc-link">Ver servicio <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
  }).join('');
}

/* ===================== CARRITO ===================== */
function addToCart(row, explicitQty){
  const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
  if(!p || p.estado === 'Agotado') return;
  let qtyToAdd = Number.isFinite(Number(explicitQty)) && Number(explicitQty) > 0 ? Math.floor(Number(explicitQty)) : 1;
  if(explicitQty == null && p.unit === 'unidad'){
    const input = document.getElementById(`qtyinput-${row}`);
    if(input){
      qtyToAdd = parseInt(input.value, 10);
      if(!qtyToAdd || qtyToAdd < 1) qtyToAdd = 1;
    }
  }
  const existing = cart.find(i=>String(i.row)===String(p.row));
  if(existing){
    existing.qty += qtyToAdd;
    // Mantener sincronizados los datos visuales del producto en el carrito.
    existing.img = p.img || existing.img || '';
    existing.icon = p.icon || existing.icon || '🎂';
  } else {
    // Guardar también la imagen permite mostrarla aunque el catálogo tarde
    // en cargar o el usuario vuelva a abrir el carrito en esta sesión.
    cart.push({row:p.row, name:p.name, price:p.price, unit:p.unit, qty:qtyToAdd, img:p.img || '', icon:p.icon || '🎂'});
  }
  saveCart();
  openCart();
}
function changeQty(i, delta){
  cart[i].qty += delta;
  if(cart[i].qty<=0) cart.splice(i,1);
  saveCart();
}
function removeItem(i){ cart.splice(i,1); saveCart(); }

function renderCart(){
  document.getElementById('cartCount').textContent = cart.reduce((a,i)=>a+i.qty,0);
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if(cart.length===0){
    body.innerHTML = `<div class="empty-cart">🛒<br>Tu carrito está vacío.<br>Agrega productos del catálogo.</div>`;
    foot.innerHTML = '';
    return;
  }
  let cartUpdated = false;
  body.innerHTML = cart.map((i,idx)=>{
    const p = (window.PRODUCTS||[]).find(x=>String(x.row)===String(i.row));
    // Sincronizar la ficha completa: si el catálogo cambió, nombre, precio e
    // imagen deben corresponder al mismo producto, no a datos antiguos del carrito.
    if(p){
      const updates = {name:p.name, price:p.price, unit:p.unit, img:p.img || i.img || '', icon:p.icon || i.icon || '🎂'};
      for(const [key,value] of Object.entries(updates)){
        if(i[key] !== value){ i[key] = value; cartUpdated = true; }
      }
    }
    // Usar el mismo archivo de imagen que la tarjeta del catálogo.
    const imgSrc = i.img ? toWebP(i.img) : '';
    const media = imgSrc
      ? `<img src="${esc(imgSrc)}" alt="${esc(i.name)}" loading="lazy" decoding="async">`
      : esc(i.icon || '🎂');
    return `
    <div class="cart-item">
      <div class="ico">${media}</div>
      <div class="meta">
        <h4>${esc(i.name)}</h4>
        <small>${formatPrice(i.price)} ${i.unit==='unidad'?'c/u':''}</small>
        <div class="qty-ctrl">
          <button onclick="changeQty(${idx},-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${idx},1)">+</button>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${idx})">Quitar</button>
    </div>`;
  }).join('');
  if(cartUpdated){
    try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(_) {}
  }
  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  foot.innerHTML = `
    <div class="row-total"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="delivery-note"><span class="delivery-note-title">🚚 Entrega a domicilio</span><span class="delivery-note-desc">El costo se calcula según la distancia y se confirma por WhatsApp.</span></div>
    <div class="row-total"><b>Total</b><b>${formatPrice(subtotal)}</b></div>
    <div class="zelle-note">💳 También aceptamos pagos por <b>Zelle</b></div>
    <button class="btn btn-cart-continue" onclick="openOrderModal()">Continuar pedido<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
}

function openCart(){ document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

/* ===================== MODAL DE PEDIDO ===================== */
function openOrderModal(){
  if(cart.length===0){ alert('Agrega al menos un producto al carrito antes de continuar.'); return; }
  closeCart();
  document.getElementById('orderModal').classList.add('open');
  document.getElementById('overlay').classList.add('open');
  const today = new Date(); today.setDate(today.getDate()+3);
  document.getElementById('f_date').min = today.toISOString().split('T')[0];
}
function closeModal(){ document.getElementById('orderModal').classList.remove('open'); document.getElementById('overlay').classList.remove('open'); }

function sendOrder(e){
  e.preventDefault();
  const name = document.getElementById('f_name').value;
  const phone = document.getElementById('f_phone').value;
  const email = document.getElementById('f_email').value;
  const date = document.getElementById('f_date').value;
  const time = document.getElementById('f_time').value;
  const ampm = document.getElementById('f_ampm').value;
  const address = document.getElementById('f_address').value;
  const city = document.getElementById('f_city').value;
  const eventType = document.getElementById('f_event').value;
  const guests = document.getElementById('f_guests').value;
  const delivery = document.getElementById('f_delivery').value;
  const notes = document.getElementById('f_notes').value;

  const subtotal = cart.reduce((a,i)=>a+i.price*i.qty,0);
  let msg = `Hola, deseo realizar el siguiente pedido en Fabi's Cake:%0A%0A*PRODUCTOS*%0A`;
  cart.forEach(i=>{
    msg += `${i.qty}x ${i.name} ............ ${encodeURIComponent(formatPrice(i.price*i.qty))}%0A`;
  });
  msg += `%0A*TOTAL: ${encodeURIComponent(formatPrice(subtotal))}*%0A%0A`;
  msg += `*DATOS DEL PEDIDO*%0A`;
  msg += `Cliente: ${name}%0A`;
  msg += `Teléfono: ${phone}%0A`;
  if(email) msg += `Correo: ${email}%0A`;
  msg += `Fecha del evento: ${date}%0A`;
  msg += `Hora: ${time} ${ampm}%0A`;
  msg += `Tipo de evento: ${eventType}%0A`;
  if(guests) msg += `Invitados: ${guests}%0A`;
  msg += `Entrega: ${delivery}%0A`;
  msg += `Dirección: ${address}, ${city}%0A`;
  if(notes) msg += `Observaciones: ${notes}%0A`;
  msg += `%0AEsperamos confirmación del pedido. Gracias.`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  cart = []; saveCart(); closeModal();
  return false;
}

function quoteWA(productName){
  const msg = encodeURIComponent(`Hola, me gustaría cotizar: ${productName}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ===================== UI GENERAL ===================== */
function toggleTheme(){
  const body = document.body;
  const isDark = body.getAttribute('data-theme')==='dark';
  body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('fc_theme', isDark ? 'light' : 'dark');
}
function toggleNav(){ document.getElementById('navLinks').classList.toggle('open'); }
function closeNav(){ document.getElementById('navLinks').classList.remove('open'); }

/* ===================== GALERÍA ===================== */
function renderGallery(){
  const galleryImages = [
    {href:'assets/products/cake-premium-12.jpg', title:'Cake Premium', alt:'Cake premium personalizado'},
    {href:'assets/products/torta-o-pastel-de-15-o-para-bodas-6.jpg', title:'Pastel Bodas', alt:'Pastel para bodas o XV años'},
    {href:'assets/products/cake-en-forma-de-corazon-92.jpg', title:'Cake Corazón', alt:'Cake en forma de corazón'},
    {href:'assets/products/cake-rectangular-93.jpg', title:'Cake Rectangular', alt:'Cake rectangular'},
    {href:'assets/products/cake-rectangular-de-2-pisos-14.jpg', title:'Cake 2 Pisos', alt:'Cake rectangular de 2 pisos'},
    {href:'assets/products/decoracion-de-espacios-grandes-para-15-anos-65.jpg', title:'Decoración XV Años', alt:'Decoración de XV años'},
    {href:'assets/products/decoracion-con-globos-sencilla-61.jpg', title:'Decoración Globos', alt:'Decoración con globos'},
    {href:'assets/products/decoracion-interior-set-principal-58.jpg', title:'Decoración Interior', alt:'Decoración interior set principal'},
    {href:'assets/products/ramo-de-novia-52.jpg', title:'Ramo Novia', alt:'Ramo de novia'},
    {href:'assets/products/ramo-de-rosas-eternas-52.jpg', title:'Ramo Rosas Eternas', alt:'Ramo de rosas eternas'},
    {href:'assets/products/ramo-buchon-54.jpg', title:'Ramo Buchón', alt:'Ramo buchón'},
    {href:'assets/products/ancheta-32.jpg', title:'Ancheta', alt:'Ancheta de regalo'},
    {href:'assets/products/ancheta-de-mujer-25.jpg', title:'Ancheta Mujer', alt:'Ancheta para mujer'},
    {href:'assets/products/cesta-presentacion-34.jpg', title:'Cesta Regalo', alt:'Cesta de regalo'},
    {href:'assets/products/cesta-de-confituras-95.jpg', title:'Cesta Confituras', alt:'Cesta de confituras'},
    {href:'assets/products/combo-para-cumpleanos-20-personas-75.jpg', title:'Combo Cumpleaños', alt:'Combo para cumpleaños'},
    {href:'assets/products/sorpresa-con-disfraz-59.jpg', title:'Sorpresa Disfraz', alt:'Sorpresa con disfraz'}
  ];
  const el = document.getElementById('galleryGrid');
  if(!el) return;
  el.innerHTML = galleryImages.map(img => {
    const src = toWebP(img.href);
    return `<a href="${img.href}" target="_blank" data-title="${img.title}"><img src="${src}" loading="lazy" decoding="async" alt="${img.alt}"></a>`;
  }).join('');
}

/* ===================== INIT ===================== */
(function init(){
  const savedTheme = localStorage.getItem('fc_theme');
  if(savedTheme==='dark'){ document.body.setAttribute('data-theme','dark'); document.getElementById('themeBtn').textContent='☀️'; }
  renderPills();
  renderServices();
  renderGallery();
  renderCart();
  initFabWhatsapp();

  // El catálogo se pinta cuando products-loader.js entrega los productos de
  // Firestore (y de nuevo en cada cambio en tiempo real). data.js solo se usa
  // como respaldo, para no mostrar precios viejos mientras se carga.
  showCatalogLoading();
  window.addEventListener('products:ready', (e) => onCatalogData(e.detail));
  window.addEventListener('products:error', () => { if(!catalogReady) catalogFallbackNow(); });
  catalogWatchdog = setTimeout(catalogFallbackNow, 8000);
})();


/* ===================== BOTÓN FLOTANTE WHATSAPP ===================== */
function initFabWhatsapp(){
  const fab = document.getElementById('fabWhatsapp');
  if(!fab) return;
  let tooltipTimeout;
  function showTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity='1'; tip.style.visibility='visible'; }
  }
  function hideTooltip(){
    const tip = fab.querySelector('.fab-wa-tooltip');
    if(tip){ tip.style.opacity=''; tip.style.visibility=''; }
  }
  fab.addEventListener('touchstart', function(){
    showTooltip();
    clearTimeout(tooltipTimeout);
    tooltipTimeout = setTimeout(hideTooltip, 3000);
  }, {passive:true});
  fab.addEventListener('focus', showTooltip);
  fab.addEventListener('blur', hideTooltip);
  fab.addEventListener('mouseleave', hideTooltip);
}
