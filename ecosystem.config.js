module.exports = {
  apps: [
    {
      name: 'datanextblogs',
      script: './server.js',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '1G',
      max_restarts: 10,
      min_uptime: '10s',
      autorestart: true,
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'public/uploads'],
      env_production: {
        NODE_ENV: 'production'
      }
    }
  ],

  // Cron jobs
  cron: [
    {
      cron: '*/5 * * * *',
      apps: ['datanextblogs'],
      script: 'curl -s http://localhost:3000/api/sync-views'
    },
    {
      cron: '0 3 * * *',
      apps: ['datanextblogs'],
      script: 'curl -s http://localhost:3000/api/warm-cache'
    },
    {
      cron: '*/3 * * * *',
      script: 'curl -s http://localhost:3000/api/sync-webstory-views'
    }
  ]
};
