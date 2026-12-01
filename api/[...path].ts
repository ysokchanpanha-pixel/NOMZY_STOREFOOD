import type { Request, Response } from 'express';
import { createApp } from '../server.ts';

let appPromise: ReturnType<typeof createApp> | undefined;

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    appPromise ??= createApp({ serverless: true });
    const app = await appPromise;
    app(req, res);
  } catch (error) {
    console.error('Failed to initialize Vercel API:', error);
    res.status(500).json({ error: 'The API could not be initialized.' });
  }
}
