const fs = require('node:fs');

fs.mkdirSync('./dist', { recursive: true });
fs.copyFileSync('./index.html', './dist/index.html');
fs.copyFileSync('./styles.css', './dist/styles.css');
fs.copyFileSync('./site.css', './dist/site.css');
fs.copyFileSync('./calculator.js', './dist/calculator.js');
fs.cpSync('./tools', './dist/tools', { recursive: true });
