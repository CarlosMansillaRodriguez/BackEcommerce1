import { registerAs } from '@nestjs/config';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions.js';

export const databaseConfig = registerAs(
  'database',
  (): PostgresConnectionOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: +process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    synchronize: process.env.NODE_ENV !== 'production',
    extra: {
      timezone: process.env.TZ || 'America/La_Paz',
      options: `-c timezone=${process.env.TZ || 'America/La_Paz'}`,
    },
    ssl:
      process.env.NODE_ENV === 'prod' ? { rejectUnauthorized: false } : false, // ✅ desactiva SSL en dev/local
  }),
);
