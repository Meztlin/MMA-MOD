// Loads the game rules and data in the same order as index.html.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
scripts.filter(s => !/js\/(ui|store|sound|art|games|cutscenes)\.js/.test(s)).forEach(s => require(path.join(root, s)));
module.exports = { OL: globalThis.OL, root, scripts };
