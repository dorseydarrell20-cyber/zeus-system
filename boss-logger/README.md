# Boss Logger

Track your wins, tasks, and decisions for productivity reviews. Perfect for weekly reviews, avoiding loops, and proving productivity.

## Quick Start

```bash
# Basic usage
npm run log -- --type revenue --outcome "closed $5k deal" --mins 45

# With tags and notes
npm run log -- --type music --outcome "finished mixing track" --mins 120 --tags "mixing,production" --notes "client: Acme Records"
```

## Commands

### Main Command
```bash
npm run log -- --type <type> --outcome "<outcome>" --mins <minutes> [options]
```

### Options
| Option | Alias | Description | Required |
|--------|-------|-------------|----------|
| `--type` | `-t` | Task type (revenue/music/systems/build) | Yes |
| `--outcome` | `-o` | Description of what was accomplished | Yes |
| `--mins` | `-m` | Time spent in minutes | Yes |
| `--tags` | `-g` | Comma-separated tags | No |
| `--notes` | `-n` | Additional notes | No |
| `--help` | `-h` | Show help | No |

## Task Types

| Type | Icon | Description |
|------|------|-------------|
| `revenue` | 💰 | Sales, deals, business development |
| `music` | 🎵 | Music production, composition, mixing |
| `systems` | ⚙️ | Infrastructure, automation, tooling |
| `build` | 🔧 | Development, features, prototypes |

## Examples

### Revenue Tasks
```bash
npm run log -- --type revenue --outcome "closed enterprise deal" --mins 90
npm run log -- --type revenue --outcome "onboarded 3 new clients" --mins 60
npm run log -- --type revenue --outcome "negotiated contract renewal" --mins 30
```

### Music Tasks
```bash
npm run log -- --type music --outcome "wrote chorus for new song" --mins 45
npm run log -- --type music --outcome "mixed master track" --mins 180 --tags "mixing,mastering"
npm run log -- --type music --outcome "recorded vocals for EP" --mins 120
```

### Systems Tasks
```bash
npm run log -- --type systems --outcome "set up CI/CD pipeline" --mins 60
npm run log -- --type systems --outcome "configured monitoring alerts" --mins 30 --tags "devops,monitoring"
npm run log -- --type systems --outcome "automated backup workflow" --mins 45
```

### Build Tasks
```bash
npm run log -- --type build --outcome "implemented user auth" --mins 120
npm run log -- --type build --outcome "refactored database layer" --mins 90 --tags "refactor,backend"
npm run log -- --type build --outcome "deployed v2.0 release" --mins 30
```

## Shortcut Scripts

For faster access, use pre-configured npm scripts:

```bash
# Revenue shortcuts
npm run log:revenue -- --outcome "closed lead" --mins 15

# Music shortcuts
npm run log:music -- --outcome "finished track" --mins 45

# Systems shortcuts
npm run log:systems -- --outcome "configured backup" --mins 30

# Build shortcuts
npm run log:build -- --outcome "shipped feature" --mins 60
```

## Output

Logs are written to `BOSS_LOG.md` in the workspace root:

```markdown
# Boss Log

...

| Timestamp | Type | Outcome | Time Spent |
|-----------|------|---------|------------|
| 2026-02-03T10:52:00.000Z | 💰 **REVENUE** | closed $5k deal | 45 min |
| 2026-02-03T12:00:00.000Z | 🎵 **MUSIC** | finished mixing track | 120 min |
```

## Extending Boss Logger

### Adding New Task Types

Edit `boss-logger.js` and add to the configuration:

```javascript
const TYPES = ['revenue', 'music', 'systems', 'build', 'your-type'];

const emojis = {
  revenue: '💰',
  music: '🎵',
  systems: '⚙️',
  build: '🔧',
  'your-type': '✨'  // Add your emoji
};
```

### Adding Custom Tags

```bash
npm run log -- --type build --outcome "shipped feature" --mins 60 --tags "priority,frontend,v2"
```

### Export Formats (Future)

Planned features:
- JSON export: `npm run log:export -- --format json`
- CSV export: `npm run log:export -- --format csv`
- Weekly summary: `npm run log:summary -- --week 5`
- Time reports: `npm run log:report -- --type revenue`

## File Structure

```
boss-logger/
├── package.json        # NPM configuration
├── boss-logger.js     # Main CLI application
└── README.md          # This file

workspace root/
├── BOSS_LOG.md         # Your productivity log
└── boss-logger/        # Boss Logger directory
```

## Use Cases

### Weekly Reviews
Review your BOSS_LOG.md to identify:
- Time allocation across categories
- Key wins and accomplishments
- Patterns and productivity trends

### Avoiding Loops
- Track repeated tasks that could be automated
- Identify tasks taking too long
- Document decisions for future reference

### Proving Productivity
- Export entries for reports
- Show time investment per category
- Demonstrate impact and outcomes

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add your enhancements
4. Submit a pull request

## License

MIT
