import { logger } from '../logger.js';
import { ws_handlers } from './handler.js';
import { WsError } from './error.js';
import { Connection, ConnectionRegistry } from './connection.js';
import z, { ZodError } from 'zod';

const registry = new ConnectionRegistry();
export const clients = {};

export function websocketUpgrader(wss) {
    return function (req, socket, head) {
        wss.handleUpgrade(
            req,
            socket,
            head,
            async function wsUpgradeHandler(ws) {
                const conn = new Connection(ws, registry);

                logger.info('Client connected: %s', conn.id);

                ws.send(
                    JSON.stringify({
                        type: 'upgrade',
                        message: 'connection successful',
                        connectionId: conn.id,
                    }),
                );

                ws.on('close', function closeListener() {
                    logger.info('Client disconnected: %s', conn.id);
                });

                ws.on(
                    'message',
                    async function messageListener(data, isBinary) {
                        const rawText = isBinary ? data : data.toString('utf8');
                        let msg;
                        try {
                            msg = JSON.parse(rawText);
                            const handler = ws_handlers[msg.type];
                            if (!msg.type || !handler) {
                                throw new WsError('type of message is missing');
                            }
                            const res = await handler.handle(
                                { conn },
                                msg.payload,
                            );
                            conn.send(res);
                        } catch (err) {
                            logger.error(
                                { err, msg },
                                '[WEBSOCKET] Message listener error',
                            );
                            if (err instanceof ZodError) {
                                conn.send({
                                    type: 'error',
                                    message: z.prettifyError(err),
                                });
                            } else {
                                conn.send({
                                    type: 'error',
                                    message: err.message,
                                });
                            }
                        }
                    },
                );
            },
        );
    };
}

// async function ws_initLoad(ws) {
//     const { rows: users } = await UserRepo.findAll();

//     ws_sendMessage(ws, 'init_load', {
//         users,
//     });
// }

export function ws_sendMessage(ws, type, data) {
    const res = {
        type,
        data: {
            ...data,
        },
    };

    ws.send(JSON.stringify(res));
}

export function ws_sendError(ws, error) {
    ws.send(
        JSON.stringify({
            type: 'error',
            message: error.message,
        }),
    );
}
