export const WebSocketErrors = {
    UnknownHandler: 'UNKNOWN_HANDLER',
    BadMessage: 'BAD_MESSAGE',
    DatabaseError: 'DATABASE_ERROR',
};

export class WebSocketError extends Error {
    constructor(message, code = WebSocketErrors.BadMessage, options) {
        super(message, options);
        this.name = this.constructor.name;
        this.code = code;

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
