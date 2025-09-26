import type { Database } from '../db/client'
import type { Context as HonoContext } from 'hono'
import { connectDb } from '../db/client'
import { dataSourceManager } from '../services/websocket'

// eslint-disable-next-line ts/consistent-type-definitions
export type TRPCContext = {
  db: Database
  dataSource: typeof dataSourceManager
}

/**
 * Context for HTTP requests (Hono).
 */
export async function createHttpContext(_: unknown, c: HonoContext): Promise<TRPCContext> {
  const db = await connectDb(process.env.DATABASE_URL!)
  return {
    db,
    dataSource: dataSourceManager,
  }
}

/**
 * Context for WebSocket connections.
 * For now, we don't need a DB connection here, so we return a synchronous context.
 * We cast `db` to `any` to satisfy the TRPCContext type while debugging.
 */
export function createWsContext(opts: unknown): TRPCContext {
  return {
    db: {} as any, // Temporarily mock the db connection
    dataSource: dataSourceManager,
  }
}
