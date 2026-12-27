const fs = require('node:fs');

fs.mkdirSync('./dist', { recursive: true });
fs.copyFileSync('./code_artifact.html', './dist/index.html');
fs.copyFileSync('./styles.css', './dist/styles.css');
fs.copyFileSync('./calculator.js', './dist/calculator.js');
