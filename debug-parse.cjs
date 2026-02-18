const fs = require('fs');
const content = fs.readFileSync('LEADS_PIPELINE.md', 'utf8');

// Simpler approach - find section boundaries manually
const sections = [
  { name: 'HOT', emoji: '🔥', start: content.indexOf('🔥 HOT LEADS') },
  { name: 'WARM', emoji: '🌡️', start: content.indexOf('🌡️ WARM LEADS') },
  { name: 'COLD', emoji: '❄️', start: content.indexOf('❄️ COLD LEADS') },
];

// Find all ## headers to determine section boundaries
const headerPositions = [];
let match;
const headerRegex = /^## /gm;
while ((match = headerRegex.exec(content)) !== null) {
  headerPositions.push({ pos: match.index, line: content.substring(match.index, match.index + 50) });
}

console.log('All ## headers found:', headerPositions.length);
headerPositions.forEach((h, i) => {
  console.log(`${i}: pos=${h.pos}, line="${h.line.substring(0, 40)}..."`);
});

// Find HOT section manually
const hotStart = sections[0].start;
const nextHeader = headerPositions.find(h => h.pos > hotStart && h.line.includes('LEADS'));
const hotEnd = nextHeader ? nextHeader.pos : content.length;
const hotSection = content.substring(hotStart, hotEnd);

console.log('\nHOT section extracted:', hotSection.length, 'chars');
console.log('First 300 chars:');
console.log(hotSection.substring(0, 300));
