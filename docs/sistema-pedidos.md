# Sistema de pedidos de Fabi's Cake

## Flujo actual
- El cliente agrega productos y ajusta cantidades en el catálogo y el carrito habituales de la tienda.
- El botón **Continuar pedido** abre la ventana flotante `#orderModal`; el enlace **Agenda tu pedido** también permite abrirla.
- La ventana muestra únicamente tres apartados: **Datos del cliente**, **Datos de la entrega** y **Resumen de compra**.
- Datos del cliente: nombre y teléfono de contacto.
- Datos de entrega: nombre de la persona que recibe, fecha, hora, ciudad/localidad y modalidad de entrega o recogida. La dirección se solicita solo cuando se elige entrega a domicilio.
- El resumen se actualiza desde el carrito compartido. Agrupa los subtotales por moneda, sin conversiones; indica por separado productos pendientes de cotización y el costo de entrega por confirmar.
- El botón final prepara el mensaje y abre WhatsApp. El carrito no se vacía automáticamente.
- El número de WhatsApp se toma de la constante `WHATSAPP_NUMBER` existente en `app.js`.

## Ventana flotante
La ventana se centra sobre la página con fondo oscurecido. Se cierra con el botón ✕, al tocar fuera o al pulsar Escape. En móviles ocupa la pantalla y el contenido se desplaza dentro de la ventana. El foco vuelve al control que la abrió.

## Persistencia y seguridad
Las reglas actuales de `firestore.rules` permiten lectura pública y escritura administrativa solamente en `products` y `settings/currency`; el resto de colecciones queda denegado. Por tanto, el navegador no puede crear documentos de pedidos con la configuración vigente.

No se han debilitado esas reglas ni se ha agregado escritura pública. Los pedidos se confirman por WhatsApp. Para guardar pedidos en Firestore se necesita un endpoint confiable (por ejemplo, Cloud Function/Cloud Run con validación y control anti-spam) que escriba desde el entorno servidor. Nunca se debe incluir una clave privada o cuenta de servicio en JavaScript público.

## Archivos de referencia
El flujo no adjunta imágenes al mensaje prellenado de WhatsApp. Si el cliente necesita enviar una foto de referencia, podrá adjuntarla directamente en el chat después de abrir WhatsApp.
