# Accounting.SC — Documentación final
SENA · Tecnología en Análisis y Desarrollo de Software (ADSO) · Ficha 3186652
Aprendiz: Alfredo David González Orozco · Instructor: Andres Montoya · 10 de diciembre de 2026

## 1. Especificación de requisitos (versión final)
Alcance: sistema web para llevar cuentas (Caja, Banco, Ahorros), ingresos y egresos de una estación de servicio y calcular el saldo en pesos colombianos (COP).

| Código | Requisito funcional | Estado |
|---|---|---|
| RF-01 | Crear cuentas con nombre obligatorio y tipo (Caja, Banco, Ahorros) | Implementado |
| RF-02 | Consultar, editar y eliminar cuentas (al eliminar se borran sus movimientos) | Implementado |
| RF-03 | Registrar movimientos (ingreso/egreso) asociados a una cuenta, con monto > 0, descripción y fecha automática | Implementado |
| RF-04 | Editar y eliminar movimientos | Implementado |
| RF-05 | Consultar historial de todas las cuentas o filtrado por una cuenta | Implementado |
| RF-06 | Calcular ingresos, egresos y saldo (ingresos − egresos), total o por cuenta | Implementado |
| RF-07 | Validar datos en el servidor (nombre vacío, tipo inválido, monto ≤ 0, cuenta inexistente) | Implementado |

Requisitos no funcionales: persistencia en SQLite; interfaz adaptable a celular y computador; moneda COP; respuestas JSON con códigos HTTP (200, 201, 400, 404).

Cambios frente al plan inicial (app Android con SQLite local): se agregó backend Node.js/Express con API REST, interfaz web y las operaciones de editar y eliminar. **No incluido en esta versión:** inicio de sesión/usuarios, sincronización multiusuario y respaldo automático.

## 2. Registro técnico
### 2.1 Funcionalidades implementadas (API REST)
| Método y ruta | Función |
|---|---|
| GET /api/cuentas | Listar cuentas |
| POST /api/cuentas | Crear cuenta `{nombre, tipo}` |
| PUT /api/cuentas/:id | Actualizar cuenta |
| DELETE /api/cuentas/:id | Eliminar cuenta (y sus movimientos) |
| GET /api/movimientos?cuenta_id= | Listar movimientos (filtro opcional) |
| POST /api/movimientos | Crear `{cuenta_id, tipo, monto, descripcion}` |
| PUT /api/movimientos/:id | Actualizar movimiento |
| DELETE /api/movimientos/:id | Eliminar movimiento |
| GET /api/resumen?cuenta_id= | `{ingresos, egresos, saldo, moneda}` |
| GET /api/health | Estado del servicio |

### 2.2 Base de datos (SQLite, archivo accounting_sc.db)
Relación 1:N: una cuenta tiene cero o muchos movimientos.

**cuentas**: `id` INTEGER PK AUTOINCREMENT · `nombre` TEXT NOT NULL · `tipo` TEXT NOT NULL CHECK (Caja, Banco, Ahorros)

**movimientos**: `id` INTEGER PK AUTOINCREMENT · `cuenta_id` INTEGER NOT NULL FK → cuentas(id) ON DELETE CASCADE · `tipo` TEXT NOT NULL CHECK (INGRESO, EGRESO) · `monto` REAL NOT NULL CHECK (monto > 0) · `descripcion` TEXT · `fecha` TEXT NOT NULL (yyyy-MM-dd HH:mm)

### 2.3 Arquitectura
Navegador (public/index.html) ⇄ HTTP/JSON ⇄ Express (server.js: rutas, validaciones, lógica de saldo) ⇄ SQLite.

### 2.4 Instalación y ejecución
1. Instalar Node.js 22.13+.  2. `npm install`  3. `npm start`  4. Abrir http://localhost:3000  5. `npm test` para las pruebas.

### 2.5 Pruebas
`test.js` verifica: rechazo de nombre vacío y monto 0, saldo 1.200 con ingresos 1.000 y 500 y egreso 300 (mismo caso de BalanceCalculatorTest), actualización y eliminación de movimientos y eliminación en cascada. Resultado de la última ejecución: todas aprobadas.

## 3. Manual de usuario
> Inserta aquí tus capturas (corre `npm start` y toma una por cada paso).

1. **Abrir la aplicación:** entra a http://localhost:3000. Arriba ves Saldo, Ingresos y Egresos. *[Captura 1]*
2. **Crear una cuenta:** escribe el nombre, elige Caja/Banco/Ahorros y pulsa **Guardar cuenta**. Aparece en la tabla. *[Captura 2]*
3. **Editar o eliminar una cuenta:** pulsa **Editar**, cambia los datos y pulsa **Actualizar cuenta**; o pulsa **Eliminar** y confirma. *[Captura 3]*
4. **Registrar un movimiento:** elige cuenta, Ingreso o Egreso, escribe el monto solo con números (ej. 1000), una descripción y pulsa **Guardar movimiento**. *[Captura 4]*
5. **Monto inválido:** si el monto está vacío o es 0, aparece «Escribe un monto mayor que cero» y no se guarda. *[Captura 5]*
6. **Editar o eliminar un movimiento:** con los botones de la tabla de Consultas. El saldo se recalcula solo.
7. **Consultar:** en **Filtrar por cuenta** elige una cuenta o «Todas las cuentas»; los totales se ajustan. *[Captura 6]*

Problemas frecuentes: «No se guarda la cuenta» → nombre vacío; «No puedo elegir cuenta al registrar» → crea una cuenta primero; «No abre la página» → verifica que `npm start` siga corriendo.

## 4. Referencias
Express. (s. f.). *Express - Node.js web application framework*. https://expressjs.com
SQLite. (s. f.). *SQLite documentation*. https://www.sqlite.org/docs.html
