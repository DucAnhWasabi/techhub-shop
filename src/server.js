require('dotenv').config();
const express = require('express');
const http = require('http');
const os = require('os');
const shopApp = require('./vercelApp');
const apiApp = require('./apiApp');
const db = require('./config/db');
const redis = require('./config/redis');
const { attachSocket } = require('./socket');
const search = require('./services/searchService');

const port = Number(process.env.PORT || 3000);
const app = express();
app.set('trust proxy', 1);
app.use(shopApp);
const server = http.createServer(app);
const { io, pubClient, subClient } = attachSocket(server, apiApp);
app.locals.io = io;

async function start() {
  await db.query('SELECT 1');
  await Promise.all([redis.ping(), pubClient.ping(), subClient.ping()]);
  try { await search.syncAll(); }
  catch (error) { console.error('Không thể đồng bộ Elasticsearch lúc khởi động:', error.message); }
  server.listen(port, '0.0.0.0', () => console.log(`TechHub API đang chạy tại cổng ${port} trên ${os.hostname()}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Không thể khởi động API:', error.message);
    process.exit(1);
  });
}

// Vercel dùng HTTP server đã gắn Socket.IO; chạy local vẫn gọi start() phía trên.
module.exports = server;
