module.exports = {
  apps: [
    {
      name: 'N24-api',
      script: './server.js',
      instances: 'max',
      exec_mode: 'cluster',
    },
  ],
};
