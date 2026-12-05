import { killPort } from '@nx/node/utils';

export default async function globalTeardown() {
  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  await killPort(port);
}
