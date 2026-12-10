# Accounting.SC — Entrega final (SENA · ADSO · Ficha 3186652)
Aprendiz: Alfredo David González Orozco · Instructor: Andres Montoya

Sistema web de control de cuentas, ingresos y egresos para una estación de servicio.
Stack: Node.js + Express (backend/API REST) · SQLite (módulo integrado de Node: node:sqlite) · HTML/CSS/JS (frontend).

## Cómo correrlo
1. Instalar Node.js 22.13 o superior (LTS).
2. En la carpeta del proyecto: `npm install`
3. `npm start`  → abrir http://localhost:3000
4. (Opcional) `npm test` ejecuta las pruebas de la API.
La base `accounting_sc.db` se crea sola la primera vez.

## Estructura
- `server.js` API REST + creación del esquema SQLite
- `public/index.html` interfaz (cuentas, movimientos, consultas)
- `test.js` pruebas automáticas
- `DOCUMENTACION_FINAL.md` especificación, registro técnico y manual de usuario
