import { randomUUID } from 'node:crypto';

// session management
// for authenticated users
export class ConnectionRegistry {
    constructor() {
        this.bySession = new Map();
        this.byUser = new Map();
    }

    add(conn) {
        this.#addTo(this.bySession, conn.session.id, conn);
        this.#addTo(this.byUser, conn.user.id, conn);
    }

    remove(conn) {
        if (!conn.session) return;
        this.#removeFrom(this.bySession, conn.session.id, conn);
        this.#removeFrom(this.byUser, conn.user.id, conn);
    }
    sendToUser(userId, msg) {
        for (const conn of this.byUser.get(userId) ?? []) {
            conn.send(msg);
        }
    }

    revokeUser(userId) {
        const arr = [...(this.byUser.get(userId) ?? [])];
        for (const conn of arr) {
            conn.close(4401, 'session revoked');
        }
    }

    revokeSession(sessionId) {
        const arr = [...(this.bySession.get(sessionId) ?? [])];
        for (const conn of arr) {
            conn.close(4401, 'session revoked');
        }
    }

    #addTo(map, key, conn) {
        if (!map.has(key)) map.set(key, new Set());
        map.get(key).add(conn);
    }

    #removeFrom(map, key, conn) {
        const set = map.get(key);
        if (!set) return;
        set.delete(conn);
        if (set.size === 0) map.delete(key);
    }
}

export class Connection {
    constructor(ws, registry) {
        this.id = randomUUID();
        this.ws = ws;
        this.registry = registry;
        this.session = null;
        this.user = null;
    }

    get isAuthenticated() {
        return this.session != null;
    }

    authenticate(session, user) {
        if (this.session) this.logout();
        this.session = { id: session.id, expiresAt: session.expiresAt };
        this.user = { id: user.id };
        this.registry.add(this);
    }

    logout() {
        this.registry.remove(this);
        this.session = null;
        this.user = null;
    }

    send(msg) {
        if (this.ws.readyState === this.ws.OPEN) {
            this.ws.send(JSON.stringify(msg));
        }
    }

    close(code, reason) {
        this.ws.close(code, reason);
    }
}
