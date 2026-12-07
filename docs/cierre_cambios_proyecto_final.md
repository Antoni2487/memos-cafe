# Cierre (semanas 14–18): cambios del prototipo antes de la sustentación

Registro de los últimos cambios al prototipo publicado, en el formato de la
tabla de trazabilidad del informe (observación → cambio → evidencia).
Las capturas antes / después se toman desde la URL pública.

| # | Observación recibida | Cambio realizado | Evidencia |
|---|---|---|---|
| 1 | El login era correcto pero plano; no ayudaba a quien se equivocaba al escribir. | Login rediseñado: panel con foto y saludo según la hora (pantallas grandes); una taza que se llena de café a medida que el formulario está completo y echa vapor cuando ya se puede entrar; mensajes en vivo ("Falta la @", "Falta el .com…", "¿Quisiste decir gmail.com?" con botón *Corregir*); aviso de mayúsculas activadas; el botón dice qué falta para continuar; "Recordar mi correo". | `frontend/src/pages/auth/LoginPage.tsx`, `components/common/CampoEnVivo.tsx` |
| 2 | Las validaciones aparecían recién al guardar y con mensajes genéricos. | Módulo `utils/validacionEnVivo.ts`: valida mientras se escribe con lenguaje de la persona (correo, celular peruano de 9 dígitos con "Faltan 4 números", reglas de contraseña visibles desde antes de escribir y marcadas en vivo). Se usa en login, usuarios y teléfono del delivery. | `components/usuarios/UsuarioForm.tsx`, `pages/ordenes/TomarPedidoPage.tsx` |
| 3 | En el celular se abría el teclado equivocado. | `inputMode`, `type`, `autoComplete` y `enterKeyHint` correctos en cada campo: teclado de correo (con @), numérico para el celular, "Ir" en la contraseña, "Buscar" en la carta. | mismos archivos |
| 4 | La comanda de cocina no mostraba a qué hora llegó. | Cada comanda muestra "Llegó a las 4:12 p. m." (hora del servidor) y una etiqueta QR si la pidió el cliente desde su mesa. | `pages/cocina/CocinaPage.tsx` |
| 5 | El primer pedido por QR esperaba a que un mesero lo aceptara: el cliente se quedaba esperando sin saber nada. | El pedido por QR llega directo a cocina. La orden se registra a nombre de quien tiene la caja abierta; a los meseros solo les llega un aviso informativo. Si no hay caja abierta se le pide al cliente que llame a su mesero. | `memos_cafe/mesas/services.py` (`registrar_pedido`), pruebas en `mesas/test_pedido_por_confirmar.py` |
| 6 | La carta del QR era pobre en interacciones y el cliente se aburría esperando. | Carta según el Figma v3: saludo, promo del día con brillo, categorías como filtro con "Todo", grilla de fotos de 2 columnas, el "+" se abre en un contador (− 1 +) y la tarjeta se marca al elegirla, vibración corta al agregar, animación de la foto volando al carrito, pantalla "¡Tu pedido está en cocina!" con check dibujado. En "Mi pedido": línea de tiempo vertical (Recibido → En preparación → Listo → Servido), datos curiosos "Mientras esperas" y tarjeta de pedido en curso en la carta. | `pages/pedido/CartaCliente.tsx`, `MiPedido.tsx`, `EnviadoACocina.tsx` |
| 7 | El cliente no sabía cuándo le iban a servir. | Hora aproximada de servicio ("Te lo servimos aprox. a las 4:12") con barra de avance. Se estima con una base de preparación, la cantidad de productos y las comandas que la cocina tiene en cola (dato nuevo `comandas_en_cocina` del endpoint público). | `pages/pedido/horaEstimada.ts` |
| 8 | Para pedir algo al mesero había que buscarlo con la mirada. | Campanita: el cliente elige el motivo (que se acerque, cubiertos, agua, consulta) y al mesero le llega "Mesa 4 te llama" con sonido en cualquier pantalla; un toque en "Voy" la quita. Se puede volver a llamar después de 1 minuto. | `pages/pedido/LlamarMesero.tsx`, `components/layout/MesasLlaman.tsx`, `POST /api/mesas/qr/<codigo>/llamar-mesero/` |
| 9 | La carta tenía pocos productos y sin fotos. | Comando `python manage.py poblar_carta`: 30 productos en 6 categorías (Cafés, Bebidas frías, Tés y chocolates, Postres, Sándwiches, Champagne) con foto de portada y galería. Fotos con licencia Creative Commons, citadas en `memos_cafe/productos/carta_imagenes/CREDITOS.md`. | `memos_cafe/productos/carta_inicial.py` |

## Accesibilidad y movimiento

- Todas las animaciones nuevas respetan `prefers-reduced-motion`.
- Los mensajes de validación usan `aria-live` y `aria-describedby`; los
  campos con error llevan `aria-invalid`.
- Los colores de texto siguen la paleta existente (pares AA).

## Uso de IA

Se usó Claude Code como apoyo para implementar estos cambios (código,
pruebas y este registro), siguiendo el prototipo de Figma del equipo.
