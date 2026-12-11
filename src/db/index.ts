import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export type DatabaseProvider = 'supabase' | 'cloudsql';

interface ParsedPgConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseSupabaseUri(raw: string): ParsedPgConfig | null {
  const trimmed = raw.trim().replace(/^["']|["']$/g, '');
  const match = trimmed.match(/^postgres(?:ql)?:\/\/(.*)$/i);
  if (!match) return null;

  const rest = match[1];
  const slashIdx = rest.indexOf('/');
  const authority = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
  const pathAndQuery = slashIdx === -1 ? 'postgres' : rest.slice(slashIdx + 1);
  const queryIdx = pathAndQuery.indexOf('?');
  const database = safeDecode((queryIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, queryIdx)) || 'postgres');

  // Use lastIndexOf('@') so unencoded '@' inside password still parses host accurately
  const atIdx = authority.lastIndexOf('@');
  if (atIdx === -1) return null;

  const userInfo = authority.slice(0, atIdx);
  const hostPort = authority.slice(atIdx + 1);

  const colonIdx = userInfo.indexOf(':');
  const user = safeDecode(colonIdx === -1 ? userInfo : userInfo.slice(0, colonIdx));
  const password = safeDecode(colonIdx === -1 ? '' : userInfo.slice(colonIdx + 1));

  let host = hostPort;
  let port = 5432;
  if (hostPort.startsWith('[')) {
    const closeBracket = hostPort.indexOf(']');
    if (closeBracket !== -1) {
      host = hostPort.slice(1, closeBracket);
      const portPart = hostPort.slice(closeBracket + 1);
      if (portPart.startsWith(':')) {
        const parsedPort = Number(portPart.slice(1));
        if (Number.isFinite(parsedPort) && parsedPort > 0) port = parsedPort;
      }
    }
  } else {
    const portColon = hostPort.lastIndexOf(':');
    if (portColon !== -1) {
      host = hostPort.slice(0, portColon);
      const parsedPort = Number(hostPort.slice(portColon + 1));
      if (Number.isFinite(parsedPort) && parsedPort > 0) port = parsedPort;
    }
  }

  if (!host || !user) return null;
  return { host, port, user, password, database };
}

function getSupabaseConfig(): ParsedPgConfig | null {
  const raw = process.env['SUPABASE_DB_URL'] || process.env['DATABASE_URL'] || '';
  if (!raw.trim()) return null;
  return parseSupabaseUri(raw);
}

export function isSupabaseUrlHttpProjectUrl(): boolean {
  const raw = (process.env['SUPABASE_DB_URL'] || '').trim().replace(/^["']|["']$/g, '');
  return /^https?:\/\//i.test(raw);
}

export function getDatabaseProvider(): DatabaseProvider {
  return getSupabaseConfig() ? 'supabase' : 'cloudsql';
}

export const createPool = () => {
  if (!global._postgresPool) {
    const supabaseCfg = getSupabaseConfig();

    if (supabaseCfg) {
      global._postgresPool = new Pool({
        host: supabaseCfg.host,
        port: supabaseCfg.port,
        user: supabaseCfg.user,
        password: supabaseCfg.password,
        database: supabaseCfg.database,
        ssl: { rejectUnauthorized: false },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 25000,
      });
    } else {
      global._postgresPool = new Pool({
        host: process.env['SQL_HOST'],
        user: process.env['SQL_USER'],
        password: process.env['SQL_PASSWORD'],
        database: process.env['SQL_DB_NAME'],
        max: 10,
        connectionTimeoutMillis: 25000,
      });
    }

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
