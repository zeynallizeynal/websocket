import {
    IsNotEmpty,
    IsObject,
    IsOptional,
    validate,
    validateOrReject,
    ValidationError,
} from 'class-validator';
import { IncomingMessage } from 'node:http';
import * as Stream from 'node:stream';
import {
    RawData,
    WebSocketServer,
    ServerOptions as WebSocketServerOptions,
} from 'ws';
import { logger } from '../logger.js';
import { Connection, ConnectionRegistry } from './connection.js';
import { WsHandlers } from './handlers.js';

class WsValidMessage {
    constructor(data: any) {
        this.type = data.type;
        this.payload = data.payload;
    }
    @IsNotEmpty()
    type: string;

    @IsOptional()
    @IsObject()
    payload?: unknown;
}

export class WebSocketApplication {
    private readonly wss;
    constructor(
        private readonly registry: ConnectionRegistry,
        options?: WebSocketServerOptions,
    ) {
        const wss = new WebSocketServer({ noServer: true, ...options });

        this.wss = wss;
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

            ws.on('message', this.messageHandler.bind(this, conn));
            ws.on('close', this.closeHandler.bind(this, conn));
        });
    }

    destroy() {
        this.wss.close();
    }

    private async closeHandler(conn: Connection) {
        logger.info(`[WEBSOCKET] Client disconnected: ${conn.id}`);
    }

    private async messageHandler(
        conn: Connection,
        raw: RawData,
        isBinary: boolean,
    ) {
        const data = isBinary ? raw : raw.toString('utf-8');
        const msg = new WsValidMessage(data);
        const errors = await validate(msg);
        if (errors.length > 0) {
            // validation failed
            conn.send({
                type: 'error',
                message: 'Validation failed',
                errors: errors.flatMap(
                    (e) => e.constraints && Object.values(e.constraints),
                ),
            });
        } else {
            // validation passed
            const handler = WsHandlers[msg.type as keyof typeof WsHandlers];
            if (handler == null) {
                conn.send({
                    type: 'error',
                    message: 'unknown message type',
                });
                return;
            }
            handler.handle(conn, msg.payload);
        }
    }
}
