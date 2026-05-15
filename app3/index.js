import express from 'express';
import dotenv from 'dotenv';
import './src/db.js';
import routes from './src/routes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/', routes);

const PORT = Number(process.env.PORT);
const APP_NAME = process.env.APP_NAME;
const DB_NAME = process.env.DB_NAME;

function logAppBanner() {
  console.log('================================');
  console.log(`  ${APP_NAME} running on port ${PORT}   `);
  console.log(`  Connected to: ${DB_NAME}        `);
  console.log('================================');
}

function startServer() {
  app.listen(PORT, logAppBanner);
}

startServer();
