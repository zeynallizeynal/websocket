import { randomUUID } from 'node:crypto';
import { WebSocket } from 'ws';
import { Session } from '../entities/Session.js';
import { User } from '../entities/User.js';

// session management
// for authenticated users
export class ConnectionRegistry {
    public bySession: Map<string, Set<Connection>>;
    public byUser: Map<string, Set<Connection>>;
    constructor() {
        this.bySession = new Map();
        this.byUser = new Map();
    }

    add(conn: Connection) {
        this.#addTo(this.bySession, conn.session!.id, conn);
        this.#addTo(this.byUser, conn.user!.id, conn);
    }

    remove(conn: Connection) {
        if (!conn.session) return;
        this.#removeFrom(this.bySession, conn.session.id, conn);
        if (conn.user) {
            this.#removeFrom(this.byUser, conn.user.id, conn);
        }
    }
    
    sendToUser(userId: string, msg: string) {
        for (const conn of this.byUser.get(userId) ?? []) {
            conn.send(msg);
        }
    }

    revokeUser(userId: string) {
        const arr = [...(this.byUser.get(userId) ?? [])];
        for (const conn of arr) {
            conn.close(4401, 'session revoked');
        }
    }

    revokeSession(sessionId: string) {
        const arr = [...(this.bySession.get(sessionId) ?? [])];
        for (const conn of arr) {
            conn.close(4401, 'session revoked');
        }
    }

    #addTo(map: Map<string, Set<Connection>>, key: string, conn: Connection) {
        if (!map.has(key)) map.set(key, new Set());
        map.get(key)?.add(conn);
    }

    #removeFrom(
        map: Map<string, Set<Connection>>,
        key: string,
        conn: Connection,
    ) {
        const set = map.get(key);
        if (!set) return;
        set.delete(conn);
        if (set.size === 0) map.delete(key);
    }
}

type ConnectionSession = Pick<Session, 'id' | 'expiresAt'>;
type ConnectionUser = Pick<User, 'id'>;

export class Connection {
    public id: string;
    public ws: WebSocket;
    public session: ConnectionSession | null;
    public user: ConnectionUser | null;

    constructor(
        ws: WebSocket,
        private readonly registry: ConnectionRegistry,
    ) {
        this.id = randomUUID();
        this.ws = ws;
        this.session = null;
        this.user = null;
    }

    get isAuthenticated() {
        return this.session != null;
    }

    authenticate(session: ConnectionSession, user: ConnectionUser) {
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

    send(msg: unknown) {
        if (this.ws.readyState === this.ws.OPEN) {
            this.ws.send(JSON.stringify(msg));
        }
    }

    success(msg: unknown) {
        this.send(
            typeof msg === 'object'
                ? {
                      ...msg,
                      ok: true,
                  }
                : msg,
        );
    }

    fail(msg: unknown) {
        this.send(
            typeof msg === 'object'
                ? {
                      ...msg,
                      ok: false,
                  }
                : msg,
        );
    }

    close(code: number, reason: string | Buffer) {
        this.ws.close(code, reason);
    }
}
