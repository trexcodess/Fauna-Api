import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): Record<string, unknown> {
    return {
      name: 'Fauna API',
      status: 'online',
      version: '0.0.1',
      description: 'NestJS backend API for Fauna pet management and AI forensics',
      endpoints: {
        auth: ['POST /auth/signup', 'POST /auth/signin', 'GET /auth/profile', 'POST /auth/refresh'],
        pets: [
          'GET /pets',
          'POST /pets/bounties',
          'POST /pets/analyze',
          'GET /pets/archive',
          'POST /pets/analyze-video',
        ],
      },
    };
  }
}
