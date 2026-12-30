"use strict";
// Pedidos de titulares de dados (RGPD): exportar ou apagar tudo o que há sobre um cliente.
// Uso:  DATABASE_URL=... node scripts/dados-cliente.js exportar 912345678
//       DATABASE_URL=... node scripts/dados-cliente.js apagar   912345678      (ou um email)
// Procura por telemóvel (com ou sem +351) ou por email. "apagar" é definitivo.
// Lembre-se: as cópias de segurança diárias deixam de ter esses dados ao fim de 14 dias.
const { Pool } = require("pg");

(async () => {
  const [, , action, who] = process.argv;
  if (!process.env.DATABASE_URL || !["exportar", "apagar"].includes(action) || !who) {
    console.error("Uso: DATABASE_URL=... node scripts/dados-cliente.js exportar|apagar <telemóvel ou email>");
    process.exit(1);
  }
  const local = /@(localhost|127\.0\.0\.1)/.test(process.env.DATABASE_URL);
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: local ? false : { rejectUnauthorized: false } });
  const phone = who.replace(/[\s.\-()]/g, "").replace(/^\+351/, "");
  const where = "(replace(phone,'+351','') = $1 OR lower(email) = lower($2))";
  if (action === "exportar") {
    const r = await pool.query(`SELECT id, day, "time", service_name, price_cents, name, phone, email, pay_mode, status, created_at FROM bookings WHERE ${where} ORDER BY day, "time"`, [phone, who]);
    console.log(JSON.stringify(r.rows, null, 2));
    console.error(`${r.rowCount} marcação(ões).`);
  } else {
    const r = await pool.query(`DELETE FROM bookings WHERE ${where}`, [phone, who]);
    console.log(`Apagadas ${r.rowCount} marcação(ões).`);
  }
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
