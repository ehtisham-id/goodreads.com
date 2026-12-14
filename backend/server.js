const connectDB = require('./config/db');
const app = require('./app');

if (require.main === module) {
  connectDB().then(() => {
    app.listen(3000, () => {
      console.log('Goodreads API running at http://localhost:3000');
    });
  }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
