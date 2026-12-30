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
