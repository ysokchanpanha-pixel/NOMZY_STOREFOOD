import { drizzle } from 'drizzle-orm/mysql2';
import mysql, { Pool } from 'mysql2/promise';
import * as schema from './schema.ts';

declare global {
  var _mysqlPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: process.env.SQL_HOST,
      port: Number(process.env.SQL_PORT || 3306),
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 15000,
    });

  }
  return global._mysqlPool;
};

const pool = createPool();

export const db = drizzle({ client: pool, schema, mode: 'default' });
