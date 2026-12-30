"use strict";
// Preenche as páginas legais com os dados de config.json › legal (via /api/config)
(async () => {
  let cfg;
  try { cfg = await (await fetch("/api/config")).json(); } catch { return; }
  const lg = cfg.legal || {};
  const val = { ...lg, name: cfg.name, address: lg.address || cfg.address, phone: lg.phone || cfg.phone, cancelHoursBefore: cfg.cancelHoursBefore, retentionMonths: lg.retentionMonths };
  let missing = 0;
  for (const el of document.querySelectorAll("[data-legal]")) {
    const v = val[el.dataset.legal];
    if (v === undefined || v === null || String(v).trim() === "") { el.textContent = "[por preencher]"; el.classList.add("missing"); missing++; }
    else el.textContent = String(v);
  }
  const alert = document.getElementById("alertMissing");
  if (alert) alert.hidden = missing === 0;
  const m = document.querySelector("[data-legal='email']");
  if (m && lg.email) { const a = document.createElement("a"); a.href = "mailto:" + lg.email; a.textContent = lg.email; m.replaceChildren(a); m.classList.remove("missing"); }
})();
