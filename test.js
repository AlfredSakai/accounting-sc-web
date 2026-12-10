// Pruebas de integración de la API (equivalen a BalanceCalculatorTest + CRUD). Ejecutar: npm test
const assert = require('assert');
process.env.PORT = 0;
const app = require('./server');
const srv = app.listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/api`;
  const j = (u, m = 'GET', b) => fetch(base + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }).then(async r => ({ s: r.status, d: await r.json() }));
  try {
    assert.strictEqual((await j('/cuentas', 'POST', { nombre: '', tipo: 'Caja' })).s, 400);
    const c = (await j('/cuentas', 'POST', { nombre: 'Caja prueba', tipo: 'Caja' })).d.id;
    assert.strictEqual((await j('/movimientos', 'POST', { cuenta_id: c, tipo: 'INGRESO', monto: 0 })).s, 400);
    const m1 = (await j('/movimientos', 'POST', { cuenta_id: c, tipo: 'INGRESO', monto: 1000 })).d.id;
    await j('/movimientos', 'POST', { cuenta_id: c, tipo: 'INGRESO', monto: 500 });
    await j('/movimientos', 'POST', { cuenta_id: c, tipo: 'EGRESO', monto: 300 });
    assert.strictEqual((await j('/resumen?cuenta_id=' + c)).d.saldo, 1200);
    await j('/movimientos/' + m1, 'PUT', { cuenta_id: c, tipo: 'INGRESO', monto: 2000 });
    assert.strictEqual((await j('/resumen?cuenta_id=' + c)).d.saldo, 2200);
    await j('/movimientos/' + m1, 'DELETE');
    assert.strictEqual((await j('/resumen?cuenta_id=' + c)).d.saldo, 200);
    await j('/cuentas/' + c, 'DELETE');
    assert.strictEqual((await j('/movimientos')).d.length, 0);
    console.log('TODAS LAS PRUEBAS APROBADAS');
  } catch (e) { console.error('FALLÓ:', e.message); process.exitCode = 1; }
  srv.close(); process.exit();
});
