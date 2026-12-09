import { killPort } from '@nx/node/utils';

export default async function globalTeardown() {
  const port = process.env.API_PORT ? Number(process.env.API_PORT) : 3000;
  await killPort(port);
}
