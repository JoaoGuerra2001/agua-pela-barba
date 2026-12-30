const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const cfg = read("config.json");
const shimSrc = fs.readFileSync(path.join(__dirname, "shim.js"), "utf8");
const shim = (mode) => shimSrc.replace("__CONFIG__", () => cfg).replace("__MODE__", mode);


// letras e páginas legais embutidas para a demo funcionar a partir de ficheiros
const b64 = (f) => "data:font/woff2;base64," + fs.readFileSync(path.join(root, "public", "fonts", f)).toString("base64");
const fonts = (css) => css.replace(/url\("\/?fonts\/([^"]+)"\)/g, (_, f) => `url("${b64(f)}")`);
const legalJs = read("public/legal.js").replace('cfg = await (await fetch("/api/config")).json();', () => "cfg = " + cfg + ";");
const toDemoLinks = (h) => h.replace(/href="\/?(#marcar)?"/g, (m, a) => `href="demo-site-cliente.html${a || ""}"`)
  .replace(/href="\/#marcar"/g, 'href="demo-site-cliente.html#marcar"').replace(/privacidade\.html/g, "demo-privacidade.html").replace(/termos\.html/g, "demo-termos.html");
for (const [src, out] of [["privacidade", "demo-privacidade.html"], ["termos", "demo-termos.html"]]) {
  let pg = read(`public/${src}.html`);
  pg = pg.replace('<link rel="stylesheet" href="style.css">', () => "<style>\n" + fonts(read("public/style.css")) + "\n</style>");
  pg = pg.replace('<script src="legal.js"></script>', () => "<script>\n" + legalJs + "\n</script>");
  pg = pg.replace(/href="\/#marcar"/g, 'href="demo-site-cliente.html#marcar"').replace(/href="\/"/g, 'href="demo-site-cliente.html"');
  pg = pg.replace(/privacidade\.html/g, "demo-privacidade.html").replace(/termos\.html/g, "demo-termos.html");
  fs.writeFileSync(path.join(root, "demo", out), pg);
}

// site do cliente
let site = read("public/index.html");
site = site.replace('<link rel="stylesheet" href="style.css">', () => "<style>\n" + fonts(read("public/style.css")) + "\n</style>");
site = site.replace('<script src="app.js"></script>', () => "<script>\n" + shim("cliente") + "\n</script>\n<script>\n" + read("public/app.js").replace(/privacidade\.html/g, "demo-privacidade.html").replace(/termos\.html/g, "demo-termos.html") + "\n</script>");
site = site.replace(/(href=")(privacidade|termos)\.html/g, "$1demo-$2.html");
fs.writeFileSync(path.join(root, "demo", "demo-site-cliente.html"), site);

// painel do administrador
let adm = read("admin/admin.html");
adm = adm.replace('<link rel="stylesheet" href="admin.css">', () => "<style>\n" + fonts(read("admin/admin.css")) + "\n</style>");
adm = adm.replace('<script src="admin.js"></script>', () => "<script>\n" + shim("admin") + "\n</script>\n<script>\n" + read("admin/admin.js") + "\n</script>");
fs.writeFileSync(path.join(root, "demo", "demo-painel-admin.html"), adm);

console.log("site", site.length, "painel", adm.length);

// demo completa: site + painel + páginas legais numa só página (partilham os dados pela página-mãe)
{
  const page = (f) => fs.readFileSync(path.join(root, "demo", f), "utf8");
  const inject = (h) => h.replace("</body>", () => "<script>addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';var to=/privacidade/.test(h)?'priv':/termos/.test(h)?'termos':/demo-site-cliente/.test(h)?'site':null;if(to){e.preventDefault();parent.postMessage({apb:1,type:'nav',to:to},'*')}});addEventListener('message',function(e){if(e.data&&e.data.apb===1&&e.data.type==='refresh'){var b=document.getElementById('reload');if(b)b.click()}});<\/script></body>");
  const js = (t) => JSON.stringify(t).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const full = `<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Demo completa · Água pela Barba</title>
<style>
html,body{height:100%;margin:0;font:15px system-ui,sans-serif;background:#0B1F2A}
body{display:flex;flex-direction:column}
.tabs{display:flex;gap:6px;padding:8px;background:#0B1F2A;flex-wrap:wrap}
.tabs button{font:inherit;font-weight:700;padding:8px 16px;border-radius:999px;border:1.5px solid #6CC0D9;background:transparent;color:#E8F1F3;cursor:pointer}
.tabs button[aria-selected=true]{background:#C8382B;border-color:#C8382B;color:#fff}
iframe{flex:1;width:100%;border:0;background:#fff;display:none}
iframe.on{display:block}
</style></head><body>
<div class="tabs" role="tablist" id="tabs"></div>
<iframe id="f-site" name="apb-site" title="Site do cliente"></iframe>
<iframe id="f-admin" name="apb-admin" title="Painel do administrador"></iframe>
<iframe id="f-priv" name="apb-priv" title="Política de privacidade"></iframe>
<iframe id="f-termos" name="apb-termos" title="Termos e cancelamentos"></iframe>
<script>
const PAGES = { site: ${js(inject(page("demo-site-cliente.html")))}, admin: ${js(inject(page("demo-painel-admin.html")))}, priv: ${js(inject(page("demo-privacidade.html")))}, termos: ${js(inject(page("demo-termos.html")))} };
const NAMES = { site: "Site do cliente", admin: "Painel do administrador" };
const frames = {}; for (const k of Object.keys(PAGES)) frames[k] = document.getElementById("f-" + k);
let state = {}; // dados partilhados (marcações e folgas)
function show(k) {
  for (const [n, f] of Object.entries(frames)) f.classList.toggle("on", n === k);
  for (const b of document.querySelectorAll("#tabs button")) b.setAttribute("aria-selected", String(b.dataset.k === k));
  if (k === "admin") post(frames.admin.contentWindow, { type: "refresh" });
}
for (const [k, label] of Object.entries(NAMES)) {
  const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.textContent = label; b.setAttribute("role", "tab");
  b.addEventListener("click", () => show(k)); document.getElementById("tabs").append(b);
}
function post(w, o) { try { w.postMessage({ apb: 1, ...o }, "*"); } catch (e) {} }
window.addEventListener("message", (e) => {
  const m = e.data; if (!m || m.apb !== 1) return;
  const from = Object.entries(frames).find(([, f]) => f.contentWindow === e.source); if (!from) return;
  if (m.type === "nav") { show(m.to); return; }
  if (m.type === "hello") { post(e.source, { type: "state", data: state }); return; }
  if (m.type === "reload") { state = {}; start(); show("site"); return; }
  if (m.type === "set") state[m.k] = m.v; else if (m.type === "del") delete state[m.k]; else return;
  for (const [n, f] of Object.entries(frames)) if (f.contentWindow !== e.source) post(f.contentWindow, m);
});
function start() {
  frames.site.srcdoc = PAGES.site; frames.priv.srcdoc = PAGES.priv; frames.termos.srcdoc = PAGES.termos;
  frames.admin.srcdoc = ""; // o painel carrega depois de o site ter criado os dados iniciais
  setTimeout(() => { frames.admin.srcdoc = PAGES.admin; }, 700);
}
start(); show("site");
</script></body></html>`;
  fs.writeFileSync(path.join(root, "demo", "demo-completa.html"), full);
  console.log("completa", full.length);
}
