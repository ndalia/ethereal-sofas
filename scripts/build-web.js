const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const output = path.resolve(process.argv[2] || 'build-web');
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(root, 'public'), output, { recursive: true });
fs.copyFileSync(path.join(root, 'web/demo-api.js'), path.join(output, 'demo-api.js'));

const catalog = {};
for (const color of fs.readdirSync(path.join(root, 'products')).sort()) {
  const category = path.join(root, 'products', color);
  for (const name of fs.readdirSync(category).sort()) {
    const dir = path.join(category, name);
    const key = ['products', color, name].join('/');
    const image = fs.readdirSync(dir).find(file => file.endsWith('.png'));
    catalog[key] = { img: key + '/' + image, info: JSON.parse(fs.readFileSync(path.join(dir, 'info.json'))) };
  }
}
fs.writeFileSync(path.join(output, 'catalog.json'), JSON.stringify(catalog));
fs.copyFileSync(path.join(root, 'data/faq.json'), path.join(output, 'faq.json'));
for (const name of fs.readdirSync(output).filter(file => file.endsWith('.html'))) {
  const file = path.join(output, name);
  const html = fs.readFileSync(file, 'utf8').replace('</head>', '    <script src="demo-api.js"></script>\n</head>')
    .replace('</header>', '</header>\n    <p class="demo-notice" style="text-align:center">Portfolio demo · Cart stays in this browser. Use sample details in the forms.</p>');
  fs.writeFileSync(file, html);
}
