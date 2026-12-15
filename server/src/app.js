import express from 'express';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import pinoHttp from 'pino-http';

import { logger } from './logger.js';
import { db } from './db.js';
import { websocketUpgrader } from './websocket/websocket.js';

const app = express();
app.set('view engine', 'pug');

// middlewares
// app.use(express.static(path.join(cwd(), "public")));
app.use(pinoHttp({ logger }));

const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', websocketUpgrader(wss));

server.listen(3000, function serverListener() {
    logger.info('[SERVER] Server is listening on 3000');
    logger.info('[SERVER] http://localhost:3000');
});

// graceful shutdown
let isShuttingDown = false;

app.use(function shutdownHandler(req, res, next) {
    if (isShuttingDown) {
        res.set('Connection', 'close');
        return res.statusCode(503).send('Server is shutting down...');
    }
    next();
});

async function shutdown(signal) {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`Received ${signal}. Starting graceful shutdown...`);

    // force exit if cleanup hangs past the orchestrator's grace period
    const forceExitTimeout = setTimeout(function forceShutdown() {
        console.error(
            'Could not close connections in time, forcefully shutting down',
        );
        process.exit(1);
    }, 10000);
    forceExitTimeout.unref(); // prevent timer from keeping the event loop alive on its own

    // stop accepting new connections and wait for active requests to finish
    server.close(async function onServerClose(err) {
        if (err) {
            logger.fatal('[SERVER] Error closing HTTP server:', err);
            process.exit(1);
        }

        try {
            // close external resources and services
            await db.end();
            wss.close();
            logger.info('[SERVER] All resources closed. Exiting cleanly.');
            process.exit(0);
        } catch (cleanupErr) {
            logger.error('[SERVER] Error during resource cleanup:', cleanupErr);
            process.exit(1);
        }
    });
}

process.once('SIGTERM', function sigtermHandler() {
    shutdown('SIGTERM');
});
process.once('SIGINT', function sigtermHandler() {
    shutdown('SIGINT');
});
