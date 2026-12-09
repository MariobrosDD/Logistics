import { waitForPortOpen } from '@nx/node/utils';

export default async function globalSetup() {
  const host = process.env.HOST ?? 'localhost';
  const port = process.env.API_PORT ? Number(process.env.API_PORT) : 3000;
  await waitForPortOpen(port, { host });
}
