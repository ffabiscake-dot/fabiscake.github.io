# Sistema de pedidos de Fabi's Cake

## Integración actual
- La sección **Agenda tu pedido** vive en la página principal y utiliza la colección de productos ya cargada desde Firestore mediante `products-loader.js`.
- El selector de productos y el resumen utilizan el carrito existente de `app.js`; no crean una segunda fuente de catálogo ni convierten monedas.
- Los productos con precio publicado se suman por moneda. Los productos marcados para cotizar y los importes de entrega sin configuración se muestran como pendientes de confirmación.
- La confirmación prepara el mensaje y abre WhatsApp. El carrito se conserva después de abrir el enlace para evitar pérdida de datos. El número de WhatsApp se toma de la constante `WHATSAPP_NUMBER` existente en `app.js` para evitar duplicar la configuración.

## Límite de persistencia detectado
Las reglas actuales de `firestore.rules` permiten lectura pública y escritura administrativa solamente en `products` y `settings/currency`; la regla final deniega el resto de colecciones. Por tanto, el navegador no puede crear documentos de pedidos con la configuración vigente.

No se ha debilitado esa regla ni se ha agregado escritura pública. Para guardar pedidos en Firestore se necesita un endpoint confiable (por ejemplo, Cloud Function/Cloud Run con validación, control anti-spam y reglas adecuadas) que escriba usando credenciales del entorno servidor. Nunca se debe incluir una clave privada o cuenta de servicio en JavaScript público.

## Referencias de imágenes
El flujo web no adjunta archivos al mensaje prellenado de WhatsApp. El formulario indica que el cliente puede enviar la imagen de referencia directamente en el chat después de abrirlo.


## Presentación como ventana flotante
El formulario completo se presenta dentro de `#orderModal`, una ventana flotante centrada con fondo oscurecido. Se abre desde el enlace "Agenda tu pedido" y desde los accesos que invocan `openOrderModal()`. Puede cerrarse con el botón ✕, tocando el fondo exterior o pulsando Escape. En móviles ocupa la pantalla para facilitar el uso y mantiene el desplazamiento dentro de la ventana; al cerrarse devuelve el foco al control que la abrió. El formulario ya no se muestra como una sección insertada entre las secciones públicas.


## Diseño simplificado
Se eliminaron del formulario flotante el selector de catálogo, la personalización por producto, los campos de evento y las observaciones extensas. Los productos se agregan y ajustan desde el catálogo y el carrito habitual. En la ventana flotante solo se completan los datos del cliente, la entrega y el resumen de compra.
