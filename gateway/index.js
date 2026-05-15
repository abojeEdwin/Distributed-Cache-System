import express from 'express';
import dotenv from 'dotenv';
import { createGatewayRouter } from './src/http/router.js';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT);

app.use(createGatewayRouter());

function logGatewayBanner() {
  console.log('================================');
  console.log(`  Gateway running on port ${PORT}  `);
  console.log('  Consistent Hashing Active     ');
  console.log('  Apps: App-1, App-2, App-3     ');
  console.log('================================');
}

app.listen(PORT, logGatewayBanner);

