/* Fabi's Cake — ficha técnica premium */
(() => {
 "use strict";
 const grid=document.getElementById("productGrid"); if(!grid)return;
  const money=n=>Number(n||0).toLocaleString("es",{maximumFractionDigits:2});
  const formatPrice=(n,currency="CUP")=>{const value=Number(n||0).toLocaleString("es",{minimumFractionDigits:currency==="CUP"?0:2,maximumFractionDigits:2});return currency==="USD"?"USD "+value:currency==="EUR"?"EUR "+value:value+" CUP";};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const toImg=s=>typeof window.toWebP==="function"?window.toWebP(s):s;
 const favKey="fc_product_favorites_v1";
 let current=null,qty=1,images=[],focusReturn=null,presentationOptions=[],selectedPresentation=0;
 const getFavs=()=>{try{return JSON.parse(localStorage.getItem(favKey)||"[]")}catch(_){return []}};
 const setFavs=a=>localStorage.setItem(favKey,JSON.stringify(a));
 const modal=document.createElement("div");modal.className="product-detail-overlay";modal.hidden=true;modal.innerHTML=`
 <article class="product-detail" role="dialog" aria-modal="true" aria-labelledby="pdTitle">
  <header class="pd-header"><button class="pd-head-btn" data-close type="button">← Regresar</button><div class="pd-header-actions"><button class="pd-head-btn" data-close type="button" aria-label="Cerrar ficha">✕ Cerrar</button></div></header>
  <div class="pd-layout"><section class="pd-gallery" aria-label="Fotografías del producto"><div class="pd-main-image" id="pdMain"></div><div class="pd-thumbs" id="pdThumbs"></div></section>
  <section class="pd-info"><span class="pd-kicker">Fabi's Cake · Catálogo</span><h2 class="pd-title" id="pdTitle"></h2><div class="pd-meta" id="pdMeta"></div><p class="pd-desc" id="pdDesc"></p><div class="pd-price-line" id="pdPrice"></div><div class="pd-presentation" id="pdPresentation" hidden><div class="pd-presentation-head"><strong>Elige tu presentación</strong><span>Unidades por paquete</span></div><div class="pd-presentation-options" id="pdPresentationOptions" role="group" aria-label="Presentación del producto"></div><p class="pd-presentation-summary" id="pdPresentationSummary" aria-live="polite"></p></div><p class="pd-stock" id="pdStock"></p>
  <div class="pd-qty-row"><span class="pd-qty-label" id="pdQtyLabel">Cantidad</span><div class="pd-qty"><button type="button" id="pdMinus" aria-label="Restar cantidad">−</button><output id="pdQty">1</output><button type="button" id="pdPlus" aria-label="Sumar cantidad">+</button></div></div>
  <div class="pd-actions"><button class="pd-add" id="pdAdd" type="button">Agregar al carrito</button><button class="pd-buy" id="pdBuy" type="button">Comprar ahora</button></div><button class="pd-fav" id="pdFav" type="button">♡ Añadir a favoritos</button></section></div>
  <section class="pd-sections"><div class="pd-section"><h3>Descripción completa</h3><p id="pdFullDesc"></p></div><div class="pd-section"><h3>Características y especificaciones</h3><p id="pdSpecs"></p></div><div class="pd-section"><h3>Presentación y disponibilidad</h3><p id="pdPresentation"></p></div></section>
  <section class="pd-related" id="pdRelatedWrap"><h3>También te puede interesar</h3><div class="pd-related-grid" id="pdRelated"></div></section>
 </article>`;
 document.body.appendChild(modal);
 const $=id=>document.getElementById(id);
 const normalizeProductName=name=>String(name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
 const PACK_25_PRODUCTS=["cangrejitos","pan dulce","pastisetas","pasteles rellenos","panes buffet","pastelito","bunuelos","croqueta","donas de chocolate","empanaditas","churros","palitroques","tequenos"];
 function getPresentationOptions(name){
  const n=normalizeProductName(name);
  if(n.includes("refresco")&&n.includes("naranja"))return [6,12,24];
  if(n.includes("cerveza")&&n.includes("cristal"))return [6,12,24];
  if(PACK_25_PRODUCTS.some(label=>n===label||n.includes(label)))return [25,30,40];
  return [];
 }
 function hasKnownStock(){
  return current&&current.stock!==undefined&&current.stock!==null&&current.stock!=="";
 }
 function updatePresentationSummary(){
  if(!presentationOptions.length||!selectedPresentation)return;
  const size=selectedPresentation,price=Number(current.price)||0,currency=current.currency||"CUP",packs=qty;
  const units=size*packs;
  const stock=hasKnownStock()?Number(current.stock):NaN;
  const maxPacks=Number.isFinite(stock)?Math.floor(stock/size):Infinity;
  const unavailable=maxPacks<1;
  const packagePrice=current.unit==="unidad"?formatPrice(price*size,currency):"Consultar";
  const totalPrice=current.unit==="unidad"?formatPrice(price*units,currency):"A confirmar";
  $("pdPresentationSummary").innerHTML='<span>Por paquete: <strong>'+packagePrice+'</strong></span><span>'+packs+' '+(packs===1?'paquete':'paquetes')+' · '+units+' unidades</span><span>Total estimado: <strong>'+totalPrice+'</strong></span>'+(unavailable?'<em>No hay existencias suficientes para esta presentación.</em>':"");
  $("pdAdd").disabled=$("pdBuy").disabled=unavailable||$("pdStock").classList.contains("out");
 }
 function renderPresentationPicker(){
  const wrap=$("pdPresentation"),options=$("pdPresentationOptions");
  $("pdQtyLabel").textContent=presentationOptions.length?"Paquetes":"Cantidad";
  if(!presentationOptions.length){wrap.hidden=true;return;}
  wrap.hidden=false;
  const stock=hasKnownStock()?Number(current.stock):Infinity;
  const firstAvailable=presentationOptions.find(size=>stock>=size);
  if(firstAvailable)selectedPresentation=firstAvailable;
  options.innerHTML=presentationOptions.map(size=>'<button type="button" class="pd-presentation-option" data-presentation="'+size+'" aria-pressed="'+String(size===selectedPresentation)+'"'+(stock<size?' disabled aria-disabled="true"':"")+'><strong>'+size+'</strong><span>unidades</span></button>').join("");
  updatePresentationSummary();
 }
 function toast(msg){const t=document.createElement("div");t.className="pd-toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
 function close(){if(modal.hidden)return;modal.hidden=true;document.body.style.overflow="";if(focusReturn)focusReturn.focus(); }
 function setImage(i){const src=images[i];if(!src)return;$("pdMain").innerHTML='<img src="'+esc(src)+'" alt="'+esc(current.name||"Fotografía del producto")+'" fetchpriority="high">';$("pdThumbs").querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)))}
 function open(row,trigger){
  const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(!p)return;current=p;focusReturn=trigger||document.activeElement;qty=1;
  $("pdTitle").textContent=p.name||"Producto";const cat=Array.isArray(p.cat)?p.cat.join(", "):(p.cat||"Producto");
  $("pdMeta").innerHTML='<span class="pd-chip">'+esc(cat)+'</span>'+(p.marca?'<span class="pd-chip">'+esc(p.marca)+'</span>':"");
  $("pdDesc").textContent=p.desc||"Consulta con nosotros para más información.";
  $("pdFullDesc").textContent=p.descripcionCompleta||p.desc||"Consulta con nosotros para más información.";
  $("pdSpecs").textContent=[p.caracteristicas,p.especificaciones].filter(Boolean).join("\n")||"Consulta las características disponibles por WhatsApp.";
  $("pdPresentation").textContent=[p.unit_label||p.unidadEtiqueta||p.unit||"Presentación por pedido",p.estado||"Disponible",Number.isFinite(Number(p.stock))?"Existencias: "+p.stock:null].filter(Boolean).join(" · ");
  const price=Number(p.price)||0,old=Number(p.precioAnterior||p.old_price)||0,discount=old>price&&old>0?Math.round((old-price)/old*100):0;
   $("pdPrice").innerHTML='<strong class="pd-price">'+(p.unit==="cotizar"?"Precio a cotizar":formatPrice(price,p.currency||"CUP")+(p.unit==="unidad"?" / "+esc(p.unit_label||"unidad"):""))+'</strong>'+(discount?'<del class="pd-old-price">'+formatPrice(old,p.currency||"CUP")+'</del><span class="pd-discount">-'+discount+'%</span>':"");
  const stock=Number.isFinite(Number(p.stock))?Number(p.stock):null,sold=p.estado==="Agotado"||stock===0;
  $("pdStock").textContent=sold?"Agotado":stock!==null?"Disponible · Existencias: "+stock:"Disponible";$("pdStock").className="pd-stock"+(sold?" out":"");
  images=[p.img,...(Array.isArray(p.imagenes)?p.imagenes:[])].filter(Boolean).map(toImg);
  if(images.length){setImage(0);$("pdThumbs").innerHTML=images.map((src,i)=>'<button class="pd-thumb" type="button" data-index="'+i+'" aria-label="Ver fotografía '+(i+1)+'" aria-pressed="'+(i===0)+'"><img src="'+esc(src)+'" alt="" loading="lazy"></button>').join("")}else{$("pdMain").innerHTML='<div aria-label="Sin fotografía">🎂</div>';$("pdThumbs").innerHTML=""}
  presentationOptions=getPresentationOptions(p.name);selectedPresentation=presentationOptions[0]||0;
  $("pdQty").textContent=qty;const fav=getFavs().includes(String(p.row));$("pdFav").textContent=fav?"♥ En favoritos":"♡ Añadir a favoritos";
  $("pdAdd").disabled=$("pdBuy").disabled=sold;$("pdAdd").textContent=sold?"Producto agotado":"Agregar al carrito";renderPresentationPicker();
   const related=(window.PRODUCTS||[]).filter(x=>String(x.row)!==String(p.row)&&(x.cat===p.cat||Array.isArray(x.cat)&&x.cat.includes(p.cat))).slice(0,4);
   $("pdRelated").innerHTML=related.map(x=>'<button type="button" class="pd-related-card" data-related="'+esc(x.row)+'">' +(x.img?'<img src="'+esc(toImg(x.img))+'" alt="" loading="lazy">':'<span>🎂</span>')+'<strong>'+esc(x.name)+'</strong><span>'+(x.unit==="cotizar"?"Consultar":formatPrice(x.price,x.currency||"CUP"))+'</span></button>').join("");
  $("pdRelatedWrap").hidden=!related.length;
  modal.hidden=false;document.body.style.overflow="hidden";$("pdAdd").focus();
 }
 function add(buy){if(!current)return;const isPack=!!selectedPresentation;const packs=Math.max(1,qty);const count=isPack?selectedPresentation*packs:packs;const hasStock=current.stock!==undefined&&current.stock!==null&&current.stock!=="";const max=hasStock?Number(current.stock):Infinity;if(count>max){toast("No hay existencias suficientes para esa presentación");return}if(typeof window.addToCart!=="function"){toast("No se pudo acceder al carrito");return}const presentation=isPack?{presentationSize:selectedPresentation,presentationPacks:packs}:null;close();window.addToCart(current.row,count,presentation);if(buy)toast("Producto añadido. Continúa con tu pedido.");else toast(isPack?packs+" "+(packs===1?"paquete":"paquetes")+" de "+selectedPresentation+" unidades agregado(s)":"Producto agregado al carrito")}
 grid.addEventListener("click",e=>{if(e.target.closest("button,a,input"))return;const card=e.target.closest(".card");if(!card)return;const row=card.dataset.productRow;const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(p)open(p.row,card)});
 grid.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const card=e.target.closest(".card");if(!card||e.target.closest("button,input,a"))return;const row=card.dataset.productRow;const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(p){e.preventDefault();open(p.row,card)}});
 modal.addEventListener("click",e=>{if(e.target.closest("[data-close]"))close();const option=e.target.closest("[data-presentation]");if(option&&!option.disabled){selectedPresentation=Number(option.dataset.presentation);qty=1;$("pdQty").textContent=qty;$("pdPresentationOptions").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.presentation)===selectedPresentation)));updatePresentationSummary()}const th=e.target.closest("[data-index]");if(th)setImage(Number(th.dataset.index));const rel=e.target.closest("[data-related]");if(rel)open(rel.dataset.related,rel)});
 $("pdMain").addEventListener("click",()=>{const src=images.find((_,i)=>$("pdThumbs").querySelectorAll("button")[i]?.getAttribute("aria-pressed")==="true")||images[0];if(!src)return;const z=document.createElement("div");z.className="pd-zoom";z.innerHTML='<img src="'+esc(src)+'" alt="'+esc(current?.name||"Producto")+'">';z.addEventListener("click",()=>z.remove());document.body.appendChild(z)});
 $("pdMinus").addEventListener("click",()=>{qty=Math.max(1,qty-1);$("pdQty").textContent=qty;if(presentationOptions.length)updatePresentationSummary()});
 $("pdPlus").addEventListener("click",()=>{const stock=Number(current?.stock);const max=selectedPresentation&&Number.isFinite(stock)?Math.floor(stock/selectedPresentation):(Number.isFinite(stock)&&stock>0?stock:999);qty=Math.min(max>0?max:1,qty+1);$("pdQty").textContent=qty;if(presentationOptions.length)updatePresentationSummary()});
 $("pdAdd").addEventListener("click",()=>add(false));$("pdBuy").addEventListener("click",()=>add(true));
 $("pdFav").addEventListener("click",()=>{if(!current)return;let a=getFavs(),id=String(current.row);a=a.includes(id)?a.filter(x=>x!==id):a.concat(id);setFavs(a);$("pdFav").textContent=a.includes(id)?"♥ En favoritos":"♡ Añadir a favoritos";toast(a.includes(id)?"Añadido a favoritos":"Eliminado de favoritos")});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close()});
 window.addEventListener("products:ready",()=>{if(!modal.hidden&&current){const row=current.row;const updated=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(updated)current=updated}});
})();
