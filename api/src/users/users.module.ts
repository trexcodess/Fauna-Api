import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { HuggingFaceService } from '../hugface/hugging.service';
import { UsersController } from './users.controller';

@Module({
  imports: [PrismaModule],
  providers: [UsersService, HuggingFaceService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
