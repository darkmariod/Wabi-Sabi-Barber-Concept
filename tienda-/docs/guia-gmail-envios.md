# NatuFitness — Conectar Gmail y despachar pedidos

Guía para hacerla **juntos**, el desarrollador y el dueño, en una llamada de unos 20 minutos.
Al terminar:

- Cada compra le llega por correo al dueño ("Nuevo pedido").
- El cliente recibe su correo en cada paso: pedido recibido, pago aceptado, enviado con número de guía, entregado.
- El dueño despacha desde el panel y avisa por WhatsApp con un toque.

---

## Antes de la llamada

| Quién | Tiene listo |
|---|---|
| Dueño | Su celular con la sesión de **natufitness@gmail.com** abierta, y su contraseña del panel |
| Desarrollador | La terminal con acceso al servidor y un celular para la compra de prueba |
| Desarrollador | Un correo de prueba con **+prueba**, ej.: `tunombre+prueba@gmail.com` (llega a tu Gmail normal y después se borra fácil) |

---

## Parte 1 — El dueño saca la contraseña de aplicación (5 min)

> La hace el **dueño**, en su celular o computadora, con la sesión iniciada en **natufitness@gmail.com**.

1. Abrir **myaccount.google.com** → **Seguridad**.
2. En "Cómo inicias sesión en Google", activar **Verificación en 2 pasos**. Google pide el celular y manda un código.
3. Abrir **myaccount.google.com/apppasswords**.
4. En "Nombre de la app" escribir **Tienda** → **Crear**.
5. Google muestra **16 letras** en 4 grupos (ej.: `abcd efgh ijkl mnop`). **No cerrar esa ventana** todavía.

> ⚠️ Esa contraseña no se manda por WhatsApp ni se guarda en notas. Se usa una sola vez en la Parte 2.
> Si alguna vez se filtra, se borra en esa misma página y se crea otra.

---

## Parte 2 — El desarrollador conecta la tienda (5 min)

> La hace el **desarrollador** en su computadora, con el dueño en la llamada.

1. Ejecutar en la terminal:

   ```bash
   ssh -p PUERTO usuario@IP-DEL-SERVIDOR
   ```

   ```bash
   cd /opt/natufitness && docker compose exec -it -u www-data prestashop php /opt/natufitness/scripts/setup-mail.php natufitness@gmail.com
   ```

   (El puerto, el usuario y la IP del servidor los tiene el desarrollador; no se escriben en esta guía.)

   El script muestra "Correo de la tienda: natufitness@gmail.com" y pide **"Pega la contraseña de aplicación de Google"**.

2. El dueño dicta las 16 letras, sin espacios, y el desarrollador las escribe. No se ven en pantalla: es normal.

3. Pulsar **Enter**. El script manda un **correo de prueba** a natufitness@gmail.com.

   Debe aparecer:

   ```
   Listo: correo de prueba enviado y configuración guardada.
   ```

   Si dice "No se pudo enviar el correo de prueba. Nada se guardó.":
   - Revisar que la verificación en 2 pasos esté activa.
   - Revisar que se copiaron bien las 16 letras.
   - Repetir el paso 1.

4. El dueño confirma que le llegó **"NatuFitness: correo de prueba"**. Si no aparece, mirar en Spam y marcarlo como "No es spam".

5. Ya en este punto el dueño **puede borrar la contraseña de aplicación de sus notas**, si la anotó. La tienda la guarda en su configuración interna, y esa contraseña solo sirve para enviar correos, no para entrar a la cuenta de Gmail.

---

## Parte 3 — Compra de prueba de punta a punta (10 min)

1. Desde un celular, comprar un producto en **natufitness.sevenbarber.app** con el correo **+prueba** del desarrollador. Elegir **Envío a domicilio** y pagar por **Transferencia**.
   En la confirmación, tocar **"Enviar mi pedido por WhatsApp"**: se abre la app de WhatsApp con el pedido escrito y se toca **Enviar**.
2. Revisar que lleguen:

   | Llega a | Correo |
   |---|---|
   | natufitness@gmail.com | **Nuevo pedido: #… – REFERENCIA** |
   | Cliente | **Confirmación de pedido** y **En espera de pago por transferencia** |
   | WhatsApp de la tienda | El mensaje con el pedido, la dirección y el teléfono del cliente |

3. El dueño entra al panel en **natufitness.sevenbarber.app/admin-nf/** con natufitness@gmail.com y su contraseña.
4. Ir a **Mi Tienda → Pedidos** y en el pedido tocar **Pago recibido**:
   - Al cliente le llega **"Pago aceptado"**.
   - En el panel aparece el cuadro verde **"Avisar a … por WhatsApp"** con el mensaje ya escrito. Tocar el botón: en el celular se abre la app de WhatsApp (en computadora, WhatsApp Web) con el mensaje listo; tocar **Enviar**.
5. Escribir el **número de guía** del courier en el campo **"Número de guía (opcional)"** y tocar **Enviado**:
   - Al cliente le llega **"Enviado"** con el número de guía.
   - El mensaje de WhatsApp también lleva el número de guía.
6. Cuando el cliente reciba el paquete, tocar **Entregado**. Llega el correo **"Entregado"** y se puede avisar por WhatsApp.

7. Al terminar, el desarrollador borra el pedido de prueba (solo borra los de correos **+prueba** o de las pruebas automáticas):

   ```bash
   cd /opt/natufitness && docker compose exec -T -u www-data prestashop php /opt/natufitness/scripts/setup-owner.php --purge-demo-orders --dry-run
   ```

   Revisar la lista y, si está bien, repetir sin `--dry-run`.

Para pedidos con **Retiro en local**, el botón es **Listo para retirar** en lugar de Enviado. El WhatsApp avisa que ya puede pasar a retirarlo.

---

## Qué hace el dueño en el día a día

1. Llega el correo **"Nuevo pedido"**, o el cliente le escribe por WhatsApp con el comprobante.
2. Revisa en su banco que llegó la transferencia.
3. **Mi Tienda → Pedidos → Pago recibido** → **Avisar por WhatsApp**.
4. Despacha el paquete → escribe la **guía** → **Enviado** → **Avisar por WhatsApp**.
5. Cuando lo reciben → **Entregado**.

Si un cliente no paga, se toca **Cancelar** y los productos vuelven al stock.

---

## Si algo falla

| Problema | Qué hacer |
|---|---|
| No llegan los correos | Revisar Spam. Si Google borró la contraseña de aplicación, repetir la Parte 1 y la Parte 2. |
| El panel dice "Pedido actualizado, pero no se pudo enviar el correo al cliente" | El estado sí cambió. Avisar al cliente por WhatsApp y revisar la conexión de Gmail. |
| El botón de WhatsApp no aparece | El cliente no dejó teléfono. Avisarle por correo o por llamada. |
