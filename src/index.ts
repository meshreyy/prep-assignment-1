import type { Order, RestingOrder, OrderRequest } from './state';
import { reset, users, orders, orderBook, nextOrderId } from './state';

try {
  const server = Bun.serve({
    port: 3000,
    async fetch(req) {
      const url = new URL(req.url);
      const parts = url.pathname.split('/');

      //api needs to restate the stage
      if (req.method === 'POST' && url.pathname === '/api/reset') {
        reset();
        return Response.json({ ok: true });
      }

      //api to create a user
      if (req.method === 'POST' && url.pathname === '/api/users') {
        const { userId, initialBalance } = await req.json() as { userId: string, initialBalance: number };
        users.set(userId, {
          userId,
          availableBalance: initialBalance,
          lockedMargin: 0,
          realizedPnl: 0,
          positions: new Map(),
        });
        return Response.json({ userId });
      }

      //GET /api/orders
      if (req.method === 'GET' && parts[2] === 'users' && parts[4] === 'balance') {
        const userId = parts[3] ?? '';
        const user = users.get(userId);
        if (!user) return Response.json({ error: 'user not found' }, { status: 404 });
        return Response.json({
          userId: user.userId,
          availableBalance: user.availableBalance,
          lockedMargin: user.lockedMargin,
          totalEquity: user.availableBalance + user.lockedMargin,
          realizedPnl: user.realizedPnl,
        });
      }

      //POST /api/order
      if (req.method === 'POST' && url.pathname === '/api/orders') {
        const body = await req.json() as OrderRequest;
        const user = users.get(body.userId);
        if (!user) return Response.json({ error: 'user not found' }, { status: 404 });

        //cal margin
        const margin = (body.price ?? 0) * body.quantity / (body.leverage ?? 1);
        if (user.availableBalance < margin) {
          return Response.json({
            status: 'rejected',
            reason: 'insufficient margin',
            fills: [],
            remainingQuantity: 0,
            cancelledQuantity: body.quantity,
            margin: { locked: 0, used: 0, released: 0 }
          });
        }
      }

      return Response.json({ error: 'not found' }, { status: 404 });
    }
  });

  console.log(`Listening on port ${server.port}`);
} catch(e) {
  console.error(e);
}

process.on('SIGINT', () => process.exit());
