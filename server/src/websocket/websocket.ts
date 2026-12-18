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
import { formatErrors } from '../utils/formatter.js';
import { WsError } from './error.js';

class WsValidMessage {
    constructor(data: any) {
        // this.id = data.id;
        this.type = data.type;
        this.payload = data.payload;
    }

    // @IsNotEmpty()
    // id: string;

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
            conn.success({
                type: "connection",
                message: 'Connected',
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
        try {
            const data = isBinary ? raw : raw.toString('utf-8');
            const parsed = JSON.parse(data.toString());
            const msg = new WsValidMessage(parsed);
            await validateOrReject(msg);

            // validation passed
            // get handler via type
            const handler = WsHandlers[msg.type as keyof typeof WsHandlers];
            if (handler == null) {
                conn.fail({
                    message: 'unknown message type',
                });
                return;
            }

            // handle protected requests
            if (handler.auth !== false) {
                if (!conn.isAuthenticated) {
                    return conn.fail({
                        code: 'unauthenticated',
                        message: 'Unauthenticated',
                    });
                }
                if (Date.now() >= conn.session!.expiresAt.getTime()) {
                    return conn.fail({
                        code: 'unauthenticated',
                        message: 'session expired',
                    });
                }
            }
            await handler.handle(conn, msg.payload);
        } catch (err) {
            logger.error({ err }, 'Message error');
            if (Array.isArray(err) && err[0] instanceof ValidationError) {
                conn.fail({
                    message: 'Validation failed',
                    errors: formatErrors(err),
                });
            } else if (err instanceof WsError) {
                conn.fail({
                    message: err.message,
                });
            } else if (err instanceof Error) {
                conn.fail({
                    message: err.message,
                });
            } else {
                conn.fail({
                    type: 'error',
                    message: 'Malformed JSON. Message must be in JSON shape',
                });
            }
        }
    }
}
