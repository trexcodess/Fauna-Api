import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HuggingFaceService } from '../hugface/hugging.service';

describe('HuggingFaceService', () => {
  let service: HuggingFaceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HuggingFaceService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const values: Record<string, string> = {
                HUGGINGFACE_API_KEY: 'mock-api-key',
                HUGGINGFACE_API_URL: 'https://router.huggingface.co/v1/chat/completions',
                HUGGINGFACE_MODEL: 'HuggingFaceH4/zephyr-7b-beta',
              };
              return values[key] || '';
            }),
          },
        },
      ],
    }).compile();

    service = module.get<HuggingFaceService>(HuggingFaceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
