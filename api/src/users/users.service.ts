import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HuggingFaceService } from '../hugface/hugging.service';

export type UserRecord = {
  id: string;
  email: string;
  name?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  role?: string;
  bio?: string | null;
  isOnline?: boolean;
  isSubscribed?: boolean;
  authMethod?: string;
  password: string;
  agentRank?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly huggingFaceService: HuggingFaceService,
  ) {}

  async findOne(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async searchUsers(q: string) {
    const query = q.trim();

    if (!query) {
      return this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
    }

    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { email: { contains: query, mode: 'insensitive' } },
          { name: { contains: query, mode: 'insensitive' } },
          { username: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    if (users.length > 0) {
      return users;
    }

    const searchSummary = await this.huggingFaceService.generateResponse(
      `Give me a short semantic search summary for the user lookup term: ${query}. Keep it concise and useful for a people search UI.`,
    );

    return {
      query,
      summary: searchSummary,
      matches: [],
    };
  }
}
