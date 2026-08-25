import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

type PrismaClientOptions = ConstructorParameters<typeof PrismaClient>[0];

function initAdapter(connectionString?: string): {
  options?: PrismaClientOptions;
  pool?: Pool;
} {
  if (!connectionString) return {};
  try {
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    return { options: { adapter } as PrismaClientOptions, pool };
  } catch {
    return {};
  }
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private poolReference?: Pool;

  constructor(config: ConfigService) {
    const connectionString =
      config.get<string>('DATABASE_URL') || process.env.DATABASE_URL;
    const { options, pool } = initAdapter(connectionString);
    super(options);
    this.poolReference = pool;
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Successfully connected to database');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(
        `[AI Studio] Database offline or DATABASE_URL not set (${msg}). Running in offline/mock mode until database is connected.`,
      );
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
    } catch {
      // Ignore disconnect errors
    }
    if (this.poolReference) {
      try {
        await this.poolReference.end();
      } catch {
        // Ignore pool end errors
      }
    }
  }
}
