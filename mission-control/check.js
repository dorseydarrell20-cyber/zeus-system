const fs = require('fs');
const h = fs.readFileSync('C:/Users/Zeus2/clawd/mission-control/index-unified.html', 'utf8');
console.log('File size:', h.length);
console.log('Contains hubTab:', h.includes('id="hubTab"'));
console.log('Contains tab-btn:', h.includes('class="tab-btn'));
console.log('Has script:', h.includes('<script>'));
console.log('Script position:', h.indexOf('<script>'));
console.log('Last 200 chars:', h.slice(-200));
