import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { HuggingFaceService } from '../hugface/hugging.service';

describe('UsersService', () => {
  let service: UsersService;
  const prismaUser = {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: { user: prismaUser },
        },
        {
          provide: HuggingFaceService,
          useValue: {
            generateResponse: jest.fn().mockResolvedValue('search results for volunteer'),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should search users by email name or username against the Prisma schema', async () => {
    prismaUser.findMany.mockResolvedValue([{ id: '123', email: 'alice@example.com', name: 'Alice' }]);

    const result = await service.searchUsers('alice');

    expect(prismaUser.findMany).toHaveBeenCalled();
    expect(result).toEqual([{ id: '123', email: 'alice@example.com', name: 'Alice' }]);
  });
});
