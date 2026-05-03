const express = require('express');
const app = express();
const port = 3000;

const APP_VERSION = process.env.APP_VERSION || '1.0.0';
const APP_COLOR = process.env.APP_COLOR || 'blue';

app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="background-color: ${APP_COLOR}; color: white; font-family: sans-serif; text-align: center; padding-top: 20%;">
        <h1>Blue-Green Deployment Demo</h1>
        <h2>Version: ${APP_VERSION}</h2>
        <h3>Environment: ${APP_COLOR.toUpperCase()}</h3>
      </body>
    </html>
  `);
});

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});
