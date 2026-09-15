const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distMain = path.resolve(__dirname, 'api/dist/main.js');

if (!fs.existsSync(distMain)) {
  console.log('[fauna-api] Building api workspace before starting...');
  execSync('npm run build --workspace=api', { stdio: 'inherit' });
}

require(distMain);
