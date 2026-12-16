import { ServerOptions as WebSocketServerOptions, WebSocketServer } from 'ws';
import { IncomingMessage } from 'node:http';
import { Connection, ConnectionRegistry } from './connection.js';
import * as Stream from 'node:stream';
import { logger } from '../logger.js';

export class WebSocketApplication {
    private readonly wss;
    constructor(
        private readonly registry: ConnectionRegistry,
        options?: WebSocketServerOptions,
    ) {
        this.wss = new WebSocketServer({ noServer: true, ...options });
    }

    upgrade(
        request: IncomingMessage,
        socket: Stream.Duplex,
        head: Buffer<ArrayBufferLike>,
    ) {
        this.wss.handleUpgrade(request, socket, head, (ws) => {
            const conn = new Connection(ws, this.registry);
            logger.info(`[WEBSOCKET] Client connected: ${conn.id}`);
            conn.send({
                type: 'connected',
                connectionId: conn.id,
            });
        });
    }

    destroy() {
        this.wss.close();
    }
}
