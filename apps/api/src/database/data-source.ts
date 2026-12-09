import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { entities } from './entities';

config();

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities,
  migrations: [`${__dirname}/migrations/*.ts`],
  synchronize: false,
  uuidExtension: 'pgcrypto',
});
