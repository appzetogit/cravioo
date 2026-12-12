/**
 * PM2 process definitions for the Fudron backend.
 *
 * Must stay .cjs — package.json sets "type": "module", so a .js config here would be
 * parsed as ESM and PM2 would fail to load it.
 *
 * The API server is the only producer; workers consume in separate processes so a slow
 * job never blocks the HTTP event loop. Start with:
 *   pm2 start ecosystem.config.cjs --update-env
 */

const path = require('path');

const CWD = __dirname;

/** Workers need longer than PM2's 1.6s default to finish an in-flight job on SIGTERM. */
const worker = (name, script, extra = {}) => ({
    name,
    script: path.join(CWD, script),
    cwd: CWD,
    exec_mode: 'fork',
    instances: 1,
    autorestart: true,
    max_memory_restart: '400M',
    kill_timeout: 10000,
    time: true,
    env: { NODE_ENV: 'production' },
    ...extra,
});

module.exports = {
    apps: [
        {
            name: 'cravioo-backend',
            script: path.join(CWD, 'server.js'),
            cwd: CWD,
            // Cluster mode: PM2's built-in round-robin load balancer shares port 5000
            // across all instances (nginx still just proxies to one port, no change
            // needed there). Safe here because every piece of state that would break
            // across processes is already externalized to Redis: rate-limiting uses a
            // shared Redis store (middleware/rateLimit.js), and Socket.IO already
            // attaches a Redis adapter for horizontal scaling (config/socket.js) when
            // REDIS_ENABLED=true, which it is in production.
            exec_mode: 'cluster',
            instances: 3,
            autorestart: true,
            // Heap was sitting at ~90% before this; restart rather than let V8 thrash.
            max_memory_restart: '600M',
            kill_timeout: 10000,
            time: true,
            env: { NODE_ENV: 'production' },
        },

        // Activates scheduled orders at T-15 and runs the 30-min stuck-order watchdog.
        worker('cravioo-worker-order', 'src/queues/workers/order.worker.js'),

        // Wallet credits, payment capture, refunds.
        worker('cravioo-worker-payment', 'src/queues/workers/payment.worker.js'),

        // High-frequency delivery-partner location persistence.
        worker('cravioo-worker-tracking', 'src/queues/workers/tracking.worker.js', {
            max_memory_restart: '300M',
        }),

        // Not started: otp.worker.js and notification.worker.js. Their processors are
        // still placeholders that only log and return, so running them does nothing.
        // Add them here once the SMS/FCM logic actually lands in those processors.
    ],
};