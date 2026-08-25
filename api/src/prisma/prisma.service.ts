import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { ConfigService } from '@nestjs/config';

function createPrismaClient(databaseUrl?: string) {
  return new PrismaClient({ accelerateUrl: databaseUrl }).$extends(
    withAccelerate(),
  );
}

type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

@Injectable()
export class PrismaService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly client: ExtendedPrismaClient;

  constructor(config: ConfigService) {
    const databaseUrl =
      config.get<string>('DATABASE_URL') || process.env.DATABASE_URL;
    this.client = createPrismaClient(databaseUrl);
  }

  get user() {
    return this.client.user;
  }

  get pet() {
    return this.client.pet;
  }

  async onModuleInit() {
    try {
      await this.client.$connect();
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
      await this.client.$disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }
}
