// apps/f-api/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HuggingFaceService } from './hugface/hugging.service';
import { PetsService } from './pet/pet.service';
import { PetsController } from './pet/pet.controller';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
  ],
  providers: [HuggingFaceService, PetsService],
  controllers: [PetsController],
})
export class AppModule {}
