import { createApp } from '../server.ts';

const app = await createApp({ serverless: true });

export default app;
