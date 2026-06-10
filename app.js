const env = require('./src/config/env');
const { createApp } = require('./src/app');

const app = createApp();

if (require.main === module) {
  app.listen(env.app.port, () => {
    console.log(`AgroWiki запущена: http://localhost:${env.app.port}`);
  });
}

module.exports = app;
