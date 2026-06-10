const path = require('path');

const root = path.resolve(__dirname, '..', '..');

module.exports = {
  root,
  views: path.join(root, 'views'),
  publicAssets: path.join(root, 'public/assets'),
  uploads: path.join(root, 'storage/uploads'),
  backups: path.join(root, 'storage/backups')
};
