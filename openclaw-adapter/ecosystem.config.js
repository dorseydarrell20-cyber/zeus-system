// PM2 Ecosystem Configuration for OpenClaw Adapter
module.exports = {
  apps: [{
    name: 'openclaw-adapter',
    script: 'src/index.js',
    cwd: '/home/zeus/clawd/openclaw-adapter',
    instances: 1,
    autorestart: true,
    watch: false,
    combine_logs: true,
    log_file: '/var/log/openclaw-adapter/combined.log',
    out_file: '/var/log/openclaw-adapter/out.log',
    error_file: '/var/log/openclaw-adapter/err.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    env: {
      NODE_ENV: 'production',
      OPENCLAW_URL: 'http://10.0.0.214:3737',
      OPENCLAW_API_KEY: 'openclaw-api-key-2026',
      UNIFIED_CMD_URL: 'http://127.0.0.1:4747',
      UNIFIED_CMD_API_KEY: '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693',
      POLL_INTERVAL_MS: 5000,
      PORT: 3737,
      HOST: '0.0.0.0'
    },
    env_development: {
      NODE_ENV: 'development',
      OPENCLAW_URL: 'http://10.0.0.214:3737',
      POLL_INTERVAL_MS: 2000,
      PORT: 3737
    }
  }]
};
