/* Fabi's Cake — ficha técnica premium */
(() => {
 "use strict";
 const grid=document.getElementById("productGrid"); if(!grid)return;
  const money=n=>Number(n||0).toLocaleString("es",{maximumFractionDigits:2});
  const formatPrice=(n,currency="CUP")=>{const value=Number(n||0).toLocaleString("es",{minimumFractionDigits:currency==="CUP"?0:2,maximumFractionDigits:2});return currency==="USD"?"$"+value:currency==="EUR"?value+" €":value+" CUP";};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const toImg=s=>typeof window.toWebP==="function"?window.toWebP(s):s;
 const favKey="fc_product_favorites_v1";
 let current=null,qty=1,images=[],focusReturn=null;
 const getFavs=()=>{try{return JSON.parse(localStorage.getItem(favKey)||"[]")}catch(_){return []}};
 const setFavs=a=>localStorage.setItem(favKey,JSON.stringify(a));
 const modal=document.createElement("div");modal.className="product-detail-overlay";modal.hidden=true;modal.innerHTML=`
 <article class="product-detail" role="dialog" aria-modal="true" aria-labelledby="pdTitle">
  <header class="pd-header"><button class="pd-head-btn" data-close type="button">← Regresar</button><div class="pd-header-actions"><button class="pd-head-btn" data-close type="button" aria-label="Cerrar ficha">✕ Cerrar</button></div></header>
  <div class="pd-layout"><section class="pd-gallery" aria-label="Fotografías del producto"><div class="pd-main-image" id="pdMain"></div><div class="pd-thumbs" id="pdThumbs"></div></section>
  <section class="pd-info"><span class="pd-kicker">Fabi's Cake · Catálogo</span><h2 class="pd-title" id="pdTitle"></h2><div class="pd-meta" id="pdMeta"></div><p class="pd-desc" id="pdDesc"></p><div class="pd-price-line" id="pdPrice"></div><p class="pd-stock" id="pdStock"></p>
  <div class="pd-qty-row"><span class="pd-qty-label">Cantidad</span><div class="pd-qty"><button type="button" id="pdMinus" aria-label="Restar cantidad">−</button><output id="pdQty">1</output><button type="button" id="pdPlus" aria-label="Sumar cantidad">+</button></div></div>
  <div class="pd-actions"><button class="pd-add" id="pdAdd" type="button">Agregar al carrito</button><button class="pd-buy" id="pdBuy" type="button">Comprar ahora</button></div><button class="pd-fav" id="pdFav" type="button">♡ Añadir a favoritos</button></section></div>
  <section class="pd-sections"><div class="pd-section"><h3>Descripción completa</h3><p id="pdFullDesc"></p></div><div class="pd-section"><h3>Características y especificaciones</h3><p id="pdSpecs"></p></div><div class="pd-section"><h3>Presentación y disponibilidad</h3><p id="pdPresentation"></p></div></section>
  <section class="pd-related" id="pdRelatedWrap"><h3>También te puede interesar</h3><div class="pd-related-grid" id="pdRelated"></div></section>
 </article>`;
 document.body.appendChild(modal);
 const $=id=>document.getElementById(id);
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
   $("pdPrice").innerHTML='<strong class="pd-price">'+(p.unit==="cotizar"?"Precio a cotizar":formatPrice(price,p.currency||"CUP")+(p.unit==="unidad"?" / "+esc(p.unit_label||"unidad"):""))+'</strong>'+(discount?'<del class="pd-old-price">'+formatPrice(old,p.currency||"CUP")+'</del><span class="pd-discount">-'+discount+'%</span>':"");
  $("pdPrice").innerHTML='<strong class="pd-price">'+(p.unit==="cotizar"?"Precio a cotizar":"$"+money(price)+(p.unit==="unidad"?" / "+esc(p.unit_label||"unidad"):" CUP"))+'</strong>'+(discount?'<del class="pd-old-price">$'+money(old)+'</del><span class="pd-discount">-'+discount+'%</span>':"");
  const stock=Number.isFinite(Number(p.stock))?Number(p.stock):null,sold=p.estado==="Agotado"||stock===0;
  $("pdStock").textContent=sold?"Agotado":stock!==null?"Disponible · Existencias: "+stock:"Disponible";$("pdStock").className="pd-stock"+(sold?" out":"");
  images=[p.img,...(Array.isArray(p.imagenes)?p.imagenes:[])].filter(Boolean).map(toImg);
  if(images.length){setImage(0);$("pdThumbs").innerHTML=images.map((src,i)=>'<button class="pd-thumb" type="button" data-index="'+i+'" aria-label="Ver fotografía '+(i+1)+'" aria-pressed="'+(i===0)+'"><img src="'+esc(src)+'" alt="" loading="lazy"></button>').join("")}else{$("pdMain").innerHTML='<div aria-label="Sin fotografía">🎂</div>';$("pdThumbs").innerHTML=""}
  $("pdQty").textContent=qty;const fav=getFavs().includes(String(p.row));$("pdFav").textContent=fav?"♥ En favoritos":"♡ Añadir a favoritos";
  $("pdAdd").disabled=$("pdBuy").disabled=sold;$("pdAdd").textContent=sold?"Producto agotado":"Agregar al carrito";
   $("pdRelated").innerHTML=related.map(x=>'<button type="button" class="pd-related-card" data-related="'+esc(x.row)+'">' +(x.img?'<img src="'+esc(toImg(x.img))+'" alt="" loading="lazy">':'<span>🎂</span>')+'<strong>'+esc(x.name)+'</strong><span>'+(x.unit==="cotizar"?"Consultar":formatPrice(x.price,x.currency||"CUP"))+'</span></button>').join("");
  $("pdRelated").innerHTML=related.map(x=>'<button type="button" class="pd-related-card" data-related="'+esc(x.row)+'">'+(x.img?'<img src="'+esc(toImg(x.img))+'" alt="" loading="lazy">':'<span>🎂</span>')+'<strong>'+esc(x.name)+'</strong><span>'+(x.unit==="cotizar"?"Consultar":"$"+money(x.price))+'</span></button>').join("");
  $("pdRelatedWrap").hidden=!related.length;
  modal.hidden=false;document.body.style.overflow="hidden";$("pdAdd").focus();
 }
 function add(buy){if(!current)return;const max=Number.isFinite(Number(current.stock))?Number(current.stock):Infinity;const count=Math.max(1,Math.min(qty,max));if(typeof window.addToCart!=="function"){toast("No se pudo acceder al carrito");return}close();window.addToCart(current.row,count);if(buy)toast("Producto añadido. Continúa con tu pedido.");else toast("Producto agregado al carrito")}
 grid.addEventListener("click",e=>{if(e.target.closest("button,a,input"))return;const card=e.target.closest(".card");if(!card)return;const row=card.dataset.productRow;const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(p)open(p.row,card)});
 grid.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const card=e.target.closest(".card");if(!card||e.target.closest("button,input,a"))return;const row=card.dataset.productRow;const p=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(p){e.preventDefault();open(p.row,card)}});
 modal.addEventListener("click",e=>{if(e.target.closest("[data-close]"))close();const th=e.target.closest("[data-index]");if(th)setImage(Number(th.dataset.index));const rel=e.target.closest("[data-related]");if(rel)open(rel.dataset.related,rel)});
 $("pdMain").addEventListener("click",()=>{const src=images.find((_,i)=>$("pdThumbs").querySelectorAll("button")[i]?.getAttribute("aria-pressed")==="true")||images[0];if(!src)return;const z=document.createElement("div");z.className="pd-zoom";z.innerHTML='<img src="'+esc(src)+'" alt="'+esc(current?.name||"Producto")+'">';z.addEventListener("click",()=>z.remove());document.body.appendChild(z)});
 $("pdMinus").addEventListener("click",()=>{qty=Math.max(1,qty-1);$("pdQty").textContent=qty});
 $("pdPlus").addEventListener("click",()=>{const stock=Number(current?.stock);qty=Math.min(Number.isFinite(stock)&&stock>0?stock:999,qty+1);$("pdQty").textContent=qty});
 $("pdAdd").addEventListener("click",()=>add(false));$("pdBuy").addEventListener("click",()=>add(true));
 $("pdFav").addEventListener("click",()=>{if(!current)return;let a=getFavs(),id=String(current.row);a=a.includes(id)?a.filter(x=>x!==id):a.concat(id);setFavs(a);$("pdFav").textContent=a.includes(id)?"♥ En favoritos":"♡ Añadir a favoritos";toast(a.includes(id)?"Añadido a favoritos":"Eliminado de favoritos")});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close()});
 window.addEventListener("products:ready",()=>{if(!modal.hidden&&current){const row=current.row;const updated=(window.PRODUCTS||[]).find(x=>String(x.row)===String(row));if(updated)current=updated}});
})();
