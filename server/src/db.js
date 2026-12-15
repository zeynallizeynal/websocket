import { Pool } from "pg";
import { getEnv } from "./env.js";

export const dbPool = new Pool({
  connectionString: getEnv("DB_URL"),
  max: 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 3000,
  maxUses: 7500,
  maxLifetimeSeconds: 3600,
  allowExitOnIdle: false,
});
