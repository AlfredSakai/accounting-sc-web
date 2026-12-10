const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const db = new DatabaseSync(path.join(__dirname, 'accounting_sc.db'));
db.exec('PRAGMA foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS cuentas(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK(tipo IN ('Caja','Banco','Ahorros')));
CREATE TABLE IF NOT EXISTS movimientos(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id INTEGER NOT NULL REFERENCES cuentas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK(tipo IN ('INGRESO','EGRESO')),
  monto REAL NOT NULL CHECK(monto > 0),
  descripcion TEXT,
  fecha TEXT NOT NULL);`);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const fail = (res, code, msg) => res.status(code).json({ error: msg });
const TIPOS_CUENTA = ['Caja', 'Banco', 'Ahorros'];
const ahora = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

function validarCuenta(b) {
  if (!b.nombre || !String(b.nombre).trim()) return 'El nombre es obligatorio';
  if (!TIPOS_CUENTA.includes(b.tipo)) return 'El tipo debe ser Caja, Banco o Ahorros';
}
function validarMov(b) {
  if (!db.prepare('SELECT 1 FROM cuentas WHERE id=?').get(b.cuenta_id)) return 'La cuenta no existe';
  if (!['INGRESO', 'EGRESO'].includes(b.tipo)) return 'El tipo debe ser INGRESO o EGRESO';
  const m = Number(b.monto);
  if (!Number.isFinite(m) || m <= 0) return 'Escribe un monto mayor que cero';
}

// ---- Cuentas (CRUD)
app.get('/api/cuentas', (q, r) => r.json(db.prepare('SELECT * FROM cuentas ORDER BY id').all()));
app.post('/api/cuentas', (q, r) => {
  const e = validarCuenta(q.body); if (e) return fail(r, 400, e);
  const i = db.prepare('INSERT INTO cuentas(nombre,tipo) VALUES(?,?)').run(q.body.nombre.trim(), q.body.tipo);
  r.status(201).json({ id: i.lastInsertRowid });
});
app.put('/api/cuentas/:id', (q, r) => {
  const e = validarCuenta(q.body); if (e) return fail(r, 400, e);
  const i = db.prepare('UPDATE cuentas SET nombre=?, tipo=? WHERE id=?').run(q.body.nombre.trim(), q.body.tipo, q.params.id);
  i.changes ? r.json({ ok: true }) : fail(r, 404, 'Cuenta no encontrada');
});
app.delete('/api/cuentas/:id', (q, r) => {
  const i = db.prepare('DELETE FROM cuentas WHERE id=?').run(q.params.id);
  i.changes ? r.json({ ok: true }) : fail(r, 404, 'Cuenta no encontrada');
});

// ---- Movimientos (CRUD)
app.get('/api/movimientos', (q, r) => {
  const sql = `SELECT m.*, c.nombre AS cuenta FROM movimientos m JOIN cuentas c ON c.id=m.cuenta_id`;
  r.json(q.query.cuenta_id
    ? db.prepare(sql + ' WHERE m.cuenta_id=? ORDER BY m.id DESC').all(q.query.cuenta_id)
    : db.prepare(sql + ' ORDER BY m.id DESC').all());
});
app.post('/api/movimientos', (q, r) => {
  const e = validarMov(q.body); if (e) return fail(r, 400, e);
  const b = q.body;
  const i = db.prepare('INSERT INTO movimientos(cuenta_id,tipo,monto,descripcion,fecha) VALUES(?,?,?,?,?)')
    .run(b.cuenta_id, b.tipo, Number(b.monto), (b.descripcion || '').trim(), ahora());
  r.status(201).json({ id: i.lastInsertRowid });
});
app.put('/api/movimientos/:id', (q, r) => {
  const e = validarMov(q.body); if (e) return fail(r, 400, e);
  const b = q.body;
  const i = db.prepare('UPDATE movimientos SET cuenta_id=?, tipo=?, monto=?, descripcion=? WHERE id=?')
    .run(b.cuenta_id, b.tipo, Number(b.monto), (b.descripcion || '').trim(), q.params.id);
  i.changes ? r.json({ ok: true }) : fail(r, 404, 'Movimiento no encontrado');
});
app.delete('/api/movimientos/:id', (q, r) => {
  const i = db.prepare('DELETE FROM movimientos WHERE id=?').run(q.params.id);
  i.changes ? r.json({ ok: true }) : fail(r, 404, 'Movimiento no encontrado');
});

// ---- Resumen (misma regla de BalanceCalculator: saldo = ingresos - egresos)
app.get('/api/resumen', (q, r) => {
  const w = q.query.cuenta_id ? 'WHERE cuenta_id=?' : '';
  const a = q.query.cuenta_id ? [q.query.cuenta_id] : [];
  const t = db.prepare(`SELECT
    COALESCE(SUM(CASE WHEN tipo='INGRESO' THEN monto END),0) AS ingresos,
    COALESCE(SUM(CASE WHEN tipo='EGRESO' THEN monto END),0) AS egresos FROM movimientos ${w}`).get(...a);
  r.json({ ...t, saldo: t.ingresos - t.egresos, moneda: 'COP' });
});
app.get('/api/health', (q, r) => r.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
if (require.main === module) app.listen(PORT, () => console.log(`Accounting.SC en http://localhost:${PORT}`));
module.exports = app;
