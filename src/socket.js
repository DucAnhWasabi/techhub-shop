const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const redis = require('./config/redis');
const db = require('./config/db');
const { isUuid } = require('./services/validation');

function attachSocket(server, apiApp) {
  const pubClient = redis.duplicate();
  const subClient = redis.duplicate();
  const io = new Server(server, { path: '/socket.io', serveClient: true });
  io.adapter(createAdapter(pubClient, subClient));
  apiApp.locals.io = io;

  io.on('connection', (socket) => {
    socket.on('product:join', async (productId) => {
      if (!isUuid(productId)) return;
      try {
        const result = await db.query("SELECT id FROM products WHERE id=$1 AND status='active'", [productId]);
        if (!result.rowCount) return;
        if (socket.data.productRoom) await socket.leave(socket.data.productRoom);
        socket.data.productRoom = `product:${productId}`;
        await socket.join(socket.data.productRoom);
      } catch (error) { console.error('Không thể tham gia phòng sản phẩm:', error.message); }
    });
  });

  return { io, pubClient, subClient };
}

module.exports = { attachSocket };
