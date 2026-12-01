import dotenv from 'dotenv';
import { migrate } from 'drizzle-orm/mysql2/migrator';

dotenv.config();

const { createPool, db } = await import('./index.ts');

try {
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('Database migrations completed.');
} catch (error) {
  console.error('Database migration failed:', error);
  process.exitCode = 1;
} finally {
  await createPool().end();
}
