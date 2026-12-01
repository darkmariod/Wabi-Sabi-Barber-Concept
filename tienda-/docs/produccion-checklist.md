# NatuFitness — Lista para producción

Estado de la tienda antes de la entrega. Pruebas hechas en vivo en el VPS el 27/11/2026.

## 1. Resultado de las pruebas en vivo

| Área | Resultado |
|---|---|
| Tienda | 20 de 20 pruebas OK |
| Compra con transferencia | OK en computadora, Android (360 px, Chrome) e iPhone 13 (Safari/WebKit) |
| Panel del dueño (Mi Tienda) | 32 de 32 pruebas OK, con una cuenta de perfil Dueño, sin usar la cuenta principal |
| Imágenes Docker de entrega | Arrancan solas en un dominio nuevo; compra, panel y correos en español probados |

Detalle de la **tienda**:

- La portada muestra banners y promociones, sin imágenes rotas.
- Los 27 catálogos del menú abren, y un producto de cada uno abre con su foto y el botón de compra.
- Funcionan los filtros, el buscador, el aviso de cookies y el botón de WhatsApp.
- Los logos de los bancos abren el número de cuenta. DeUna está oculto hasta que haya un QR.
- En celular el menú muestra los catálogos y no hay scroll lateral.

Detalle de la **compra con transferencia**:

- Se probó envío a domicilio y retiro en Riobamba.
- La confirmación muestra las cuentas de banco y el botón para enviar el pedido por WhatsApp.

Detalle del **panel del dueño**:

- **Menú:** solo Mi Tienda, Pedidos y Clientes, sin logo, Acceso rápido ni Ayuda.
- **Productos:** crear con 2 fotos, editar precio y oferta, mostrar en portada, ocultar y mostrar, eliminar.
- **Catálogos:** crear catálogo y subcatálogo; aparecen en el menú y su enlace abre. Renombrar, ocultar y eliminar.
- **Portada:** agregar banner, moverlo, ocultarlo y eliminarlo; quitar un producto de promociones.
- **Pedidos:**
  - Envío a domicilio: Pago recibido → Enviado → Entregado.
  - Retiro en local: Pago recibido → Listo para retirar → Entregado.
  - Cancelar pedido.
- **Clientes:** la lista abre. Servicio al Cliente no aparece.

Después de las pruebas se borró todo lo creado (producto, catálogos, banner y la cuenta temporal) y se devolvió el stock. Copia de seguridad previa en `/opt/natufitness/backups/natufitness-20261127-1753.sql.gz`.

## 2. Arreglos que salieron de las pruebas

- Los correos al cliente estaban en inglés con asunto en español. Se regeneraron en español en el VPS y en las imágenes de entrega. Respaldo de antes: `backups/mails-before-es-fix-*.tar.gz`.
- En la imagen Docker los scripts internos quedaban sin permiso de lectura y la tienda no arrancaba. Ya está corregido.
- La imagen Docker traía las carpetas `install/` y `admin/` del PrestaShop base, que bloqueaban el login del admin. Ya está corregido.

## 3. Pendiente antes de entregar

| # | Qué | Quién | Cómo |
|---|---|---|---|
| 1 | Conectar Gmail para los correos | Dueño entrega la contraseña de aplicación | `setup-mail.php` (también activa el aviso de pedido nuevo al dueño) |
| 2 | Precios reales | Dueño | Mi Tienda > Productos > Editar |
| 3 | QR de DeUna y titular de las cuentas | Dueño | Se sube y aparece solo |
| 4 | Cambiar la contraseña del dueño, que hoy es de prueba | Al entregar | `setup-owner.php --email=natufitness@gmail.com --password=-` |
| 5 | Copia mensual de la base de datos (el día 1 de cada mes) | En el servidor final | Línea de cron en `scripts/backup-db.sh` |
| 6 | Borrar los pedidos y clientes de prueba | Antes de abrir | `setup-owner.php --purge-demo-orders --dry-run`, y después sin `--dry-run` |
| 7 | Dominio y servidor del dueño | Dueño | `docs/entrega-docker.md` |

## 4. Para tener en cuenta

- "Listo para retirar" le envía al cliente el correo "Preparación en curso". Es el estado de PrestaShop que usa el panel.
- La imagen para servidores (amd64) se probó en emulación en una Mac, todavía no en un servidor real.

## 5. Repetir las pruebas

Los scripts están en `tests/e2e`; la guía para correrlos está en `tests/e2e/README.md`.
