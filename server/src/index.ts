import 'reflect-metadata';
import express from 'express';
import { createServer } from 'node:http';
import { pinoHttp } from 'pino-http';
import { logger } from './logger.js';
import { AppDataSource } from './data-source.js';
import { WebSocketApplication } from './websocket/websocket.js';
import { ConnectionRegistry } from './websocket/connection.js';

const app = express();

try {
    AppDataSource.initialize().then(function () {
        logger.info('[DATABASE] Data Source has been initialized!');
    });
} catch (error) {
    logger.error(
        { error },
        '[DATABASE] Error during Data Source initialization',
        error,
    );
}

// middlewares
app.use(pinoHttp({ logger }));

const connRegistry = new ConnectionRegistry();
const server = createServer(app);
const wss = new WebSocketApplication(connRegistry);

server.on('upgrade', wss.upgrade.bind(wss));

server.listen(3000, function serverListener() {
    logger.info('[SERVER] Server is listening on 3000');
    logger.info('[SERVER] http://localhost:3000');
});

// graceful shutdown
let isShuttingDown = false;

app.use(function shutdownHandler(req, res, next) {
    if (isShuttingDown) {
        res.set('Connection', 'close');
        return res.status(503).send('Server is shutting down...');
    }
    next();
});

async function shutdown(signal: string) {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    // force exit if cleanup hangs past the orchestrator's grace period
    const forceExitTimeout = setTimeout(function forceShutdown() {
        logger.error(
            'Could not close connections in time, forcefully shutting down',
        );
        process.exit(1);
    }, 10000);
    forceExitTimeout.unref(); // prevent timer from keeping the event loop alive on its own

    // stop accepting new connections and wait for active requests to finish
    server.close(async function onServerClose(err) {
        if (err) {
            logger.fatal({ err }, '[SERVER] Error closing HTTP server');
            process.exit(1);
        }

        try {
            // close external resources and services
            await AppDataSource.destroy();
            wss.destroy();
            logger.info('[SERVER] All resources closed. Exiting cleanly.');
            process.exit(0);
        } catch (cleanupErr) {
            logger.error(
                { err: cleanupErr },
                '[SERVER] Error during resource cleanup',
            );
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
