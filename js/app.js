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
let cart = [];
try {
  const savedCart = JSON.parse(sessionStorage.getItem('fc_cart') || '[]');
  cart = Array.isArray(savedCart) ? savedCart.filter(item => item && typeof item === 'object' && item.row != null) : [];
} catch (error) {
  console.warn('Se descartó un carrito local dañado para permitir cargar la tienda.', error);
  try { sessionStorage.removeItem('fc_cart'); } catch (_) {}
}
let activeCat = 'all';

function saveCart(){ try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(error) { console.warn('No se pudo guardar el carrito en esta sesión.', error); } renderCart(); window.dispatchEvent(new Event('fc-cart-updated')); }

/* ===================== CARGA DEL CATÁLOGO ===================== */
let catalogReady = false;
window.FABIS_CATALOG_AUTHENTICATED = false;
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
function showCatalogError(errorCode){
  catalogReady = false;
  window.FABIS_CATALOG_AUTHENTICATED = false;
  window.PRODUCTS = [];
  const el = document.getElementById('productGrid');
  if(!el) return;
  renderCart();
  if(window.FabisOrderSystem) window.FabisOrderSystem.refresh();
  const code = String(errorCode || '').trim().slice(0, 120);
  const detail = code
    ? '<p id="catalogErrorDetail" style="opacity:.65;font-size:12px;margin-top:8px">Código de diagnóstico: <code></code></p>'
    : '';
  el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 0">' +
    '<p><strong>No pudimos cargar el catálogo.</strong></p>' +
    '<p style="opacity:.7">Estamos intentando conectar con el catálogo en línea. Comprueba tu conexión y vuelve a intentarlo.</p>' +
    detail +
    '<button type="button" class="quote-btn" onclick="location.reload()">Reintentar</button></div>';
  const codeEl = document.querySelector('#catalogErrorDetail code');
  if(codeEl) codeEl.textContent = code;
}
function onCatalogData(detail){
  if(!detail || detail.source !== 'firestore' || !Array.isArray(detail.products)) return;
  window.PRODUCTS = detail.products;
  const currentRows = new Set(window.PRODUCTS.map(product => String(product.row)));
  cart = cart.filter(item => currentRows.has(String(item.row)));
  catalogReady = true;
  window.FABIS_CATALOG_AUTHENTICATED = true;
  clearTimeout(catalogWatchdog);
  const src = detail && detail.source;
  setCatalogNotice('');
  renderPills();
  renderGrid();
  // Actualizar también el resumen si la ventana de pedido estaba abierta.
  renderCart();
  if(window.FabisOrderSystem) window.FabisOrderSystem.refresh();
}
function catalogFallbackNow(){
  if(!catalogReady) showCatalogError('Firebase no confirmó los precios actuales. Vuelve a intentarlo.');
}

/* ===================== RENDER CATÁLOGO ===================== */
function renderPills(){
  const el = document.getElementById('pills');
  el.innerHTML = CATEGORIES.map(c => `<button type="button" class="pill ${c.id===activeCat?'active':''}" aria-pressed="${c.id===activeCat}" onclick="setCat('${c.id}')">${c.label}</button>`).join('');
}
function setCat(id){ activeCat = id; renderPills(); renderGrid(); }

function money(n){ return n.toLocaleString('es', { maximumFractionDigits: 2 }); }

function formatPrice(value, currency = 'CUP'){
  const amount = Number(value) || 0;
  const formatted = amount.toLocaleString('es', {
    minimumFractionDigits: currency === 'CUP' ? 0 : 2,
    maximumFractionDigits: 2
  });
  if(currency === 'USD') return 'USD ' + formatted;
  if(currency === 'EUR') return 'EUR ' + formatted;
  return formatted + ' CUP';
}

function matchesCat(p, catId){
  if(catId === 'all') return true;
  if(catId === 'destacados') return !!p.destacado;
  const cat = CATEGORIES.find(c=>c.id===catId);
  const allowed = cat && cat.sub && cat.sub.length ? cat.sub : [catId];
  if(Array.isArray(p.cat)) return p.cat.some(c=>allowed.includes(c));
  return allowed.includes(p.cat);
}


function renderProductCard(p){
  const name = esc(p.name), desc = esc(p.desc);
  const soldOut = p.estado === 'Agotado';
  const imgSrc = toWebP(p.img);
  const media = p.img
    ? `<div class="card-media" role="img" aria-label="${name}"><img src="${imgSrc}" alt="${name}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;"></div>`
    : `<div class="card-media">${esc(p.icon)}</div>`;
  if(p.unit === 'cotizar'){
    const safeName=String(p.name).replace(/['"\\<>&]/g,"");
    return `<div class="card" data-product-row="${esc(p.row)}" tabindex="0" role="group" aria-label="Ver ficha de ${name}">
      ${media}
      <div class="card-body">
        <h3>${name}</h3>
        <p class="card-description">${desc}</p>
      </div>
      <div class="card-footer">
        <span class="price quote">Precio a cotizar</span>
        <button type="button" class="quote-btn" onclick="quoteWA('${safeName}')">Cotizar</button>
      </div>
    </div>`;
  }
  const priceLabel = p.unit === 'unidad'
    ? `${formatPrice(p.price, p.currency || 'CUP')} <small>/ ${p.unit_label || 'unidad'}</small>`
    : `${formatPrice(p.price, p.currency || 'CUP')}`;
  const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
  const addControl = soldOut
    ? `<button type="button" class="add-btn" disabled aria-disabled="true" style="opacity:.55;cursor:not-allowed"><span class="add-label">Agotado</span></button>`
    : `<div class="qty-add" aria-label="Seleccionar cantidad">
         <button type="button" class="qty-step" onclick="changeCatalogQty('${p.row}', -1)" aria-label="Restar una unidad">−</button>
         <input type="number" min="1" step="1" value="1" id="qtyinput-${p.row}" class="qty-input" aria-label="Cantidad de ${name}">
         <button type="button" class="qty-step" onclick="changeCatalogQty('${p.row}', 1)" aria-label="Sumar una unidad">+</button>
         <button type="button" class="add-btn" data-add-product="${esc(p.row)}"><span class="add-plus" aria-hidden="true">${cartIcon}</span><span class="add-label">Agregar</span></button>
       </div>`;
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
}

function getDisplayCategory(product){
  return CATEGORIES.slice(2).find(category => matchesCat(product, category.id)) || null;
}

function renderGrid(){
  const el = document.getElementById('productGrid');
  const all = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const list = activeCat==='all' ? all : all.filter(p=>matchesCat(p, activeCat));
  el.classList.toggle('catalog-grouped', activeCat==='all');
  if(!list.length){
    el.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:32px 0;opacity:.7">' +
      (all.length ? 'No hay productos en esta categoría por ahora.' : 'Estamos actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos con tu pedido.') + '</p>';
    return;
  }

  if(activeCat==='all'){
    const sections = CATEGORIES.slice(2).map(category => {
      const products = list.filter(product => {
        const assigned = getDisplayCategory(product);
        return assigned && assigned.id === category.id;
      });
      if(!products.length) return '';
      return `<section class="catalog-category" aria-labelledby="catalog-category-${category.id}">
        <div class="catalog-category-heading">
          <div class="catalog-category-titleline">
            <h3 id="catalog-category-${category.id}">${esc(category.label)}</h3>
            <span class="catalog-category-count">${products.length} ${products.length===1?'producto':'productos'}</span>
          </div>
          <button type="button" class="category-jump" onclick="setCat('${category.id}')">Ver categoría <span aria-hidden="true">→</span></button>
        </div>
        <div class="category-products">${products.map(renderProductCard).join('')}</div>
      </section>`;
    });
    const uncategorized = list.filter(product => !getDisplayCategory(product));
    if(uncategorized.length){
      sections.push(`<section class="catalog-category" aria-labelledby="catalog-category-otros">
        <div class="catalog-category-heading">
          <div class="catalog-category-titleline">
            <h3 id="catalog-category-otros">Otros productos</h3>
            <span class="catalog-category-count">${uncategorized.length} ${uncategorized.length===1?'producto':'productos'}</span>
          </div>
        </div>
        <div class="category-products">${uncategorized.map(renderProductCard).join('')}</div>
      </section>`);
    }
    el.innerHTML = sections.join('');
    return;
  }

  el.innerHTML = list.map(renderProductCard).join('');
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
function changeCatalogQty(row, delta){
  const input = document.getElementById(`qtyinput-${row}`);
  if(!input) return;
  const current = Math.max(1, parseInt(input.value, 10) || 1);
  input.value = Math.max(1, current + delta);
}
function addToCart(row, explicitQty, presentation, options){
  if(!catalogReady || window.FABIS_CATALOG_AUTHENTICATED !== true) return false;
  const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
  if(!p||p.estado==="Agotado")return false;
  const presentationSize=presentation&&Number(presentation.presentationSize)>0?Math.floor(Number(presentation.presentationSize)):0;
  const presentationPacks=presentationSize?Math.max(1,Math.floor(Number(presentation.presentationPacks)||1)):0;
  let qtyToAdd=presentationSize?presentationSize*presentationPacks:(Number.isFinite(Number(explicitQty))&&Number(explicitQty)>0?Math.floor(Number(explicitQty)):1);
  if(!presentationSize&&explicitQty==null){const input=document.getElementById(`qtyinput-${row}`);if(input){const requested=parseInt(input.value,10);qtyToAdd=requested>0?requested:1;}}
  const itemName=presentationSize&&presentation.presentationTitle?presentation.presentationTitle:p.name;
  const itemPrice=presentationSize?Number(presentation.presentationPrice):Number(p.price);
  const itemCurrency=presentationSize?presentation.presentationCurrency:(p.currency||"CUP");
  const existing=cart.find(i=>String(i.row)===String(p.row)&&Number(i.presentationSize||0)===presentationSize);
  if(existing){existing.qty+=qtyToAdd;if(presentationSize)existing.presentationPacks=(Number(existing.presentationPacks)||0)+presentationPacks;existing.name=itemName;existing.price=itemPrice;existing.currency=itemCurrency||"CUP";existing.img=p.img||existing.img||"";existing.icon=p.icon||existing.icon||"🎂";}
  else cart.push({row:p.row,name:itemName,price:itemPrice,currency:itemCurrency||"CUP",unit:presentationSize?"paquete":p.unit,qty:qtyToAdd,img:p.img||"",icon:p.icon||"🎂",...(presentationSize?{presentationSize,presentationPacks}:{})});
  saveCart();
  if(!(options&&options.silent)) openCart();
  return true;
}
// Mantener una referencia pública estable: la ficha de producto y las tarjetas
// del catálogo llaman exactamente a la misma función y actualizan el mismo carrito.
window.addToCart = addToCart;

function bindCatalogCartControls(){
  const grid = document.getElementById('productGrid');
  if(!grid || grid.dataset.cartControlsBound === 'true') return;
  grid.dataset.cartControlsBound = 'true';
  // Delegación en fase de captura: funciona también con tarjetas que se
  // reconstruyen al filtrar/buscar y evita depender de onclick inline.
  grid.addEventListener('click', (event) => {
    const button = event.target && event.target.closest
      ? event.target.closest('[data-add-product]')
      : null;
    if(!button || !grid.contains(button)) return;
    event.preventDefault();
    event.stopPropagation();
    const row = button.getAttribute('data-add-product');
    if(!catalogReady || window.FABIS_CATALOG_AUTHENTICATED !== true){
      setCatalogNotice('Estamos conectando con el catálogo. Espera unos segundos y vuelve a intentarlo.');
      return;
    }
    const added = addToCart(row);
    if(added) setCatalogNotice('');
    else setCatalogNotice('No se pudo agregar este producto. Comprueba que siga disponible.');
  }, true);
}
function changeQty(i, delta){
  const item = cart[i];
  if(!item) return;
  const packSize = Number(item.presentationSize) > 0 ? Number(item.presentationSize) : 1;
  const previousPacks = item.presentationSize
    ? (Number(item.presentationPacks) || Math.round(item.qty / packSize)) : 0;
  item.qty += delta * packSize;
  if(item.presentationSize) item.presentationPacks = Math.max(0, previousPacks + delta);
  if(item.qty<=0 || (item.presentationSize && item.presentationPacks<=0)) cart.splice(i,1);
  saveCart();
}
function removeItem(i){ cart.splice(i,1); saveCart(); }

function renderCart(){
  const count = document.getElementById('cartCount');
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if(!catalogReady){
    if(count) count.textContent = '—';
    if(body) body.innerHTML = '<div class="empty-cart">Conectando con Firebase para verificar los precios…</div>';
    if(foot) foot.innerHTML = '';
    return;
  }
  count.textContent = cart.reduce((a,i)=>a+i.qty,0);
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
      const selectedVariant=i.presentationSize?(p.presentations||[]).find(v=>Number(v.units)===Number(i.presentationSize)):null;
      const updates=i.presentationSize
        ? {...(selectedVariant && selectedVariant.price != null && Number.isFinite(Number(selectedVariant.price)) ? {name:i.quoteOnly?i.name:(selectedVariant.title||i.name),price:i.quoteOnly?0:Number(selectedVariant.price),currency:selectedVariant.currency||i.currency||"CUP",unit:i.quoteOnly?"cotizar":"paquete"} : {price:0,unit:"cotizar",quoteOnly:true}),img:p.img||i.img||"",icon:p.icon||i.icon||"🎂"}
        : (i.quoteOnly ? {name:i.name,price:0,currency:i.currency||p.currency||"CUP",unit:"cotizar",img:p.img||i.img||"",icon:p.icon||i.icon||"🎂"} : {name:p.name,price:p.price,currency:p.currency||"CUP",unit:p.unit,img:p.img||i.img||"",icon:p.icon||i.icon||"🎂"});
      for(const [key,value] of Object.entries(updates)){if(i[key]!==value){i[key]=value;cartUpdated=true;}}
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
        <small>${i.unit==='cotizar'?'Precio pendiente de cotización':formatPrice(i.price, i.currency || 'CUP')+' '+(i.presentationSize?'/ paquete':(i.unit==='unidad'?'c/u':''))}</small>
        ${i.presentationSize ? `<small class="cart-presentation">${Number(i.presentationPacks)||Math.round(i.qty/i.presentationSize)} ${(Number(i.presentationPacks)||Math.round(i.qty/i.presentationSize))===1?'paquete':'paquetes'} de ${i.presentationSize} unidades</small>` : ''}
        <div class="qty-ctrl">
          <button onclick="changeQty(${idx},-1)" aria-label="Restar ${i.presentationSize?'un paquete':'una unidad'}">−</button>
          <span>${i.presentationSize ? (Number(i.presentationPacks)||Math.round(i.qty/i.presentationSize)) : i.qty}</span>
          <button onclick="changeQty(${idx},1)" aria-label="Sumar ${i.presentationSize?'un paquete':'una unidad'}">+</button>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${idx})">Quitar</button>
    </div>`;
  }).join('');
  if(cartUpdated){
    try { sessionStorage.setItem('fc_cart', JSON.stringify(cart)); } catch(_) {}
  }
  const totalsByCurrency = cart.reduce((totals, item) => {
    if(item.unit === 'cotizar') return totals;
    const currency = item.currency || 'CUP';
    const packs = item.presentationSize ? (Number(item.presentationPacks)||Math.round(item.qty/item.presentationSize)) : item.qty;
    totals[currency] = (totals[currency] || 0) + item.price * packs;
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
  if(!catalogReady){ showCatalogError('Espera a que Firebase confirme los precios actuales antes de continuar.'); return; }
  closeCart();
  window.__orderModalReturnFocus=document.activeElement;
  const modal=document.getElementById('orderModal');
  const section=document.getElementById('agenda-pedido');
  if(!modal||!section)return;
  modal.hidden=false;
  document.body.classList.add('order-modal-open');
  if(window.FabisOrderSystem)window.FabisOrderSystem.refresh();
  const closeButton=modal.querySelector('.order-modal-close');
  if(closeButton)closeButton.focus();
}
function closeModal(){
  const modal=document.getElementById('orderModal');
  if(!modal||modal.hidden)return;
  modal.hidden=true;
  document.body.classList.remove('order-modal-open');
  const returnFocus=window.__orderModalReturnFocus;
  if(returnFocus&&typeof returnFocus.focus==='function')returnFocus.focus();
}
document.addEventListener('keydown',function(event){
  if(event.key==='Escape'){
    const modal=document.getElementById('orderModal');
    if(modal&&!modal.hidden)closeModal();
  }
});

function quoteWA(productName){
  const msg = encodeURIComponent(`Hola, me gustaría cotizar: ${productName}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ===================== UI GENERAL ===================== */
function toggleTheme(){
  const body = document.body;
  const isDark = body.getAttribute('data-theme')==='dark';
  body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  const button = document.getElementById('themeBtn');
  if(button) button.textContent = isDark ? '🌙' : '☀️';
  try { localStorage.setItem('fc_theme', isDark ? 'light' : 'dark'); } catch(error) {
    console.warn('No se pudo guardar la preferencia visual.', error);
  }
}
function toggleNav(){
  const nav = document.getElementById('navLinks');
  if(!nav) return;
  const isOpen = !nav.classList.contains('open');
  nav.classList.toggle('open', isOpen);
  const backdrop = document.getElementById('navBackdrop');
  if(backdrop) backdrop.classList.toggle('open', isOpen);
  document.body.classList.toggle('nav-open', isOpen);
  const burger = document.querySelector('.burger');
  if(burger){
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.style.display = isOpen ? 'none' : '';
  }
}
function closeNav(){
  const nav = document.getElementById('navLinks');
  if(nav) nav.classList.remove('open');
  const backdrop = document.getElementById('navBackdrop');
  if(backdrop) backdrop.classList.remove('open');
  document.body.classList.remove('nav-open');
  const burger = document.querySelector('.burger');
  if(burger){
    burger.setAttribute('aria-expanded', 'false');
    burger.style.display = '';
  }
}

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
  // Registrar primero los eventos del catálogo para que ningún fallo de una
  // sección secundaria o del almacenamiento local impida recibir los productos.
  window.addEventListener('products:ready', (e) => onCatalogData(e.detail));
  window.addEventListener('products:error', (e) => showCatalogError(e.detail && e.detail.error));
  window.addEventListener('error', (e) => {
    if(!catalogReady && e.filename && (e.filename.includes('products-loader.js') || e.filename.includes('firebase-public.js'))) {
      showCatalogError('No se pudo cargar el módulo de Firebase. Comprueba la conexión a gstatic.com.');
    }
  });
  window.addEventListener('unhandledrejection', (e) => {
    const reason = e && e.reason;
    const code = reason && (reason.code || reason.message);
    if(!catalogReady && code && /firestore|firebase|network|offline|failed to fetch|unavailable/i.test(String(code))) {
      showCatalogError(String(code));
    }
  });

  showCatalogLoading();
  bindCatalogCartControls();

  let savedTheme = '';
  try { savedTheme = localStorage.getItem('fc_theme') || ''; } catch(error) {
    console.warn('No se pudo leer la preferencia visual; se usará el tema predeterminado.', error);
  }
  if(savedTheme==='dark'){
    document.body.setAttribute('data-theme','dark');
    const themeButton = document.getElementById('themeBtn');
    if(themeButton) themeButton.textContent='☀️';
  }

  // Inicializaciones independientes: un error visual no debe bloquear Firebase.
  const initializers = [
    ['categorías', renderPills],
    ['servicios', renderServices],
    ['galería', renderGallery],
    ['carrito', renderCart],
    ['WhatsApp flotante', initFabWhatsapp]
  ];
  initializers.forEach(([name, fn]) => {
    try { fn(); } catch(error) { console.error('No se pudo inicializar ' + name + '.', error); }
  });

  catalogWatchdog = setTimeout(catalogFallbackNow, 25000);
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


/* ===================== PUENTE SEGURO PARA AGENDA DE PEDIDOS ===================== */
window.FabisCakeCart = {
  snapshot: () => cart.map(item => ({...item})),
  add: (row, qty, presentation) => addToCart(row, qty, presentation, {silent:true}),
  addQuote: (row, presentation) => {
    if(!catalogReady) return false;
    const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));
    if(!p||p.estado==="Agotado")return false;
    const variant=presentation&&Number(presentation.presentationSize)>0?presentation:null;
    const size=variant?Number(variant.presentationSize):0;
    const found=cart.find(i=>String(i.row)===String(p.row)&&i.unit==="cotizar"&&Number(i.presentationSize||0)===size);
    if(found){found.qty+=size||1;if(size)found.presentationPacks=(Number(found.presentationPacks)||1)+1;}
    else cart.push({row:p.row,name:variant?(variant.presentationTitle||p.name):p.name,price:0,currency:variant?(variant.presentationCurrency||p.currency||"CUP"):(p.currency||"CUP"),unit:"cotizar",qty:size||1,img:p.img||"",icon:p.icon||"🎂",quoteOnly:true,...(variant?{presentationSize:size,presentationPacks:1}:{})});
    saveCart();return true;
  },
  changeQty: (index, delta) => { changeQty(index, delta); },
  remove: (index) => { removeItem(index); },
  clear: () => { cart=[];saveCart(); },
  product: (row) => (window.PRODUCTS||[]).find(x=>String(x.row)===String(row))||null
};
