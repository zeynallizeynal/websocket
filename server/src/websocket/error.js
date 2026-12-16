export class WsError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = this.constructor.name;

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
