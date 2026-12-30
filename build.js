const fs = require('node:fs');

fs.mkdirSync('./dist', { recursive: true });
fs.copyFileSync('./index.html', './dist/index.html');
fs.copyFileSync('./styles.css', './dist/styles.css');
fs.copyFileSync('./site.css', './dist/site.css');
fs.copyFileSync('./calculator.js', './dist/calculator.js');
fs.cpSync('./tools', './dist/tools', { recursive: true });

const invoiceVendorDir = './dist/tools/invoice-maker/vendor';
fs.mkdirSync(invoiceVendorDir, { recursive: true });
fs.copyFileSync(
    './node_modules/html2pdf.js/dist/html2pdf.bundle.min.js',
    `${invoiceVendorDir}/html2pdf.bundle.min.js`
);
fs.copyFileSync(
    './node_modules/html2pdf.js/dist/html2pdf.bundle.min.js.LICENSE.txt',
    `${invoiceVendorDir}/html2pdf.bundle.min.js.LICENSE.txt`
);
fs.copyFileSync(
    './node_modules/html2pdf.js/LICENSE',
    `${invoiceVendorDir}/html2pdf.js.LICENSE`
);
