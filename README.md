# CuentaClara · Parte A (Unidad 4)

Taller de Dispositivos Móviles · UNIACC · Alumno: Raúl Torres · Docente: José Luis Pino Cofre

CuentaClara ayuda a un grupo (casa, viaje, pichanga) a llevar los gastos compartidos y saber quién le debe a quién. Esta entrega es la **Parte A de la Unidad 4**: toma la cáscara de navegación de la Unidad 3 y construye **la primera mitad del contenido** de la aplicación (Ionic 8 + Angular 20 + Capacitor 7). La segunda mitad y el APK corresponden a la Parte B.

## Qué se construyó en esta parte (≈50 % del contenido)

| Pantalla | Qué hace ahora |
|---|---|
| Bienvenida | Entrada sin registro (ya existía en la cáscara). |
| Crear o unirse | Crea un grupo real con su nombre e integrantes (valida el nombre; quita repetidos). Incluye «Probar con datos de ejemplo». |
| Inicio | Muestra el saldo neto del usuario y el saldo de cada integrante, calculados a partir de los gastos. El selector de grupos (hoja inferior) lista los grupos reales y permite cambiar de grupo. |
| Nuevo gasto | Formulario con validación: monto, descripción, quién pagó y entre quiénes se reparte. Guarda el gasto y vuelve al historial. |
| Historial | Lista de gastos y pagos del grupo, con filtro Todos / Gastos / Pagos. |

Los datos se guardan en el almacenamiento local del dispositivo (clave `cuentaclara.v1`), así que sobreviven al cerrar la aplicación.

### Componentes nuevos de Ionic (respecto de la cáscara de la Unidad 3)

1. **`ion-segment` / `ion-segment-button`** (Historial): filtra los movimientos por tipo; el valor seleccionado alimenta una señal y la lista se recalcula.
2. **`ion-select` / `ion-select-option`** (Nuevo gasto): elige quién pagó entre los integrantes del grupo activo.

También se usan, además de los dos anteriores, `ion-checkbox` (elegir entre quiénes se reparte el gasto) y `ion-toast` (avisos de validación y confirmación).

## Pendiente para la Parte B (50 % restante)

Saldar deudas (transferencias sugeridas) y confirmación del pago por el receptor, avisos, perfil con vinculación opcional de cuenta, adjuntar foto del gasto, unirse con código, base de datos local definitiva y generación del APK sin firmar.

## Requisitos

- Node.js 20.19 o superior (probado con 22) y npm. No se necesita instalar nada más.

## Instalación y ejecución

```bash
npm install
npm start          # abre http://localhost:4200
```

Para verla como en un teléfono: abrir las herramientas del navegador (F12) y activar la vista de dispositivo móvil.

Otros comandos:

```bash
npm run build      # genera dist/cuentaclara/browser
npm test           # 5 pruebas unitarias del cálculo de saldos (requiere Google Chrome instalado)
```

### Cómo probarla rápido

1. En «Crear o unirse» pulsar **Probar con datos de ejemplo** (grupo «Casa Los Aromos» con 3 gastos y 1 pago).
2. En Inicio ver los saldos; el saldo del usuario queda en **$6.075** a favor.
3. En **Nuevo**, dejar los campos vacíos y guardar para ver las validaciones; luego ingresar un monto y una descripción y guardar.
4. En **Historial**, cambiar entre Todos, Gastos y Pagos.

## Estructura

```
src/app/
  app.ts, app.config.ts, app.routes.ts   raíz, proveedores de Ionic y rutas (con guarda: sin grupo se pide crear uno)
  models/modelos.ts                       Grupo, Miembro y Movimiento
  services/cuentas.service.ts             estado (señales de Angular), cálculo de saldos y almacenamiento local
  services/cuentas.service.spec.ts        pruebas unitarias
  pipes-clp.ts                            formato de pesos chilenos ($48.500)
  pages/                                  una carpeta por pantalla
  components/selector-grupos/             hoja inferior del selector de grupos
capturas/                                 capturas de pantalla de esta entrega
```

## Cómo se enfrentó el desarrollo

1. Se partió de la cáscara de la Unidad 3 sin cambiar su navegación y se agregó primero el modelo de datos (grupo, integrante, movimiento) y un servicio con señales de Angular, para que todas las pantallas lean el mismo estado.
2. El saldo de cada integrante se calcula siempre desde los movimientos (no se guarda), de modo que no pueda quedar desactualizado. Se escribieron pruebas unitarias para verificarlo.
3. Se construyeron en orden: Crear grupo → Inicio → Nuevo gasto → Historial, probando cada pantalla en el navegador con vista móvil antes de seguir.

## Problemas enfrentados y cómo se resolvieron

1. **Gastos que no se dividen exacto** (por ejemplo $1.000 entre 3): al redondear, los saldos dejaban de sumar cero. Se reparte la parte entera y el resto se asigna de a $1 a los primeros participantes; hay una prueba que comprueba que los saldos suman 0.
2. **Valores de los campos de texto**: `ion-input` entrega el valor como texto o nulo, también en campos numéricos. Se convierte a número y se valida que sea mayor que cero antes de guardar.
3. **Aviso de compilación (NG8113)** por un pipe importado y no usado en el selector de grupos: se eliminó el import sobrante.
4. **Abrir una ruta directamente** (por ejemplo `/tabs/inicio`) sin haber creado un grupo dejaba la pantalla sin datos: se agregó una guarda de ruta que redirige a «Crear o unirse».
5. **Servidor de prueba sin redirección a `index.html`**: al abrir rutas de Angular directamente devolvía 404. No ocurre con `npm start`; se resolvió usando un servidor con redirección para las pruebas de la versión compilada.
6. Problemas ya resueltos en la Unidad 3 que siguen vigentes: la plantilla `ionic start` no se pudo descargar (se agregó Ionic al proyecto de Angular CLI), la versión de Angular CLI debe ser compatible con la de Node (Angular 20 con Node 22), y los íconos deben registrarse con `addIcons`.
