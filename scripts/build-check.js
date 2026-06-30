const fs = require('fs');
const required = [
  'frontend/index.html',
  'frontend/assets/css/style.css',
  'frontend/assets/js/script.js',
  'frontend/assets/img/logo.svg',
  'backend/server.js',
  'vercel.json'
];
const missing = required.filter(file => !fs.existsSync(file));
if (missing.length) {
  console.error('Missing required files for deploy:');
  for (const file of missing) console.error('- ' + file);
  process.exit(1);
}
console.log('Build check passed. No compile step is required for this project.');
