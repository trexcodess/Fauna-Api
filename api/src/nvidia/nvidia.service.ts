import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface ChatMessage {
  role: string;
  content:
    | string
    | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

interface NvidiaPayload {
  model: string;
  messages: ChatMessage[];
  max_tokens: number;
  temperature: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  stream: boolean;
}

interface NvidiaResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

@Injectable()
export class NvidiaService {
  private readonly logger = new Logger(NvidiaService.name);
  private readonly apiKey: string;
  private readonly baseApiUrl: string;

  constructor(private configService: ConfigService) {
    // Pulling keys and URLs directly from your Render environment variables
    this.apiKey = this.configService.get<string>('HUGGINGFACE_API_KEY') || '';
    this.baseApiUrl =
      this.configService.get<string>('BASE_API_URL') ||
      'https://api-inference.huggingface.co/models/HuggingFaceM4/idefics2-8b-chatty';
  }

  async generateResponse(prompt: string, imageData?: string): Promise<string> {
    let selectedModel = 'HuggingFaceM4/idefics2-8b';
    let messageContent: ChatMessage['content'] = prompt;

    // Switch config structure for vision inputs (Nose print & Gait analysis)
    if (imageData) {
      selectedModel = 'HuggingFaceM4/idefics2-8b';
      messageContent = [
        {
          type: 'text',
          text: `Analyze the attached visual sample for fine-grained structural biometric patterns (nose print ridge configuration or movement/gait dynamics): ${prompt}`,
        },
        {
          type: 'image_url',
          image_url: { url: imageData },
        },
      ];
    }

    const payload: NvidiaPayload = {
      model: selectedModel,
      messages: [{ role: 'user', content: messageContent }],
      max_tokens: 2048,
      temperature: 0.2, // Keeps biometric descriptions analytical and precise
      top_p: 1.0,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
      stream: false,
    };

    try {
      this.logger.log(`🚀 Sending request to API...`);
      this.logger.log(`🧠 Target Model: ${selectedModel}`);

      const response = await axios.post<NvidiaResponse>(
        this.baseApiUrl,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );

      this.logger.log(`Success! Analysis received.`);
      return response.data.choices[0]?.message.content || '';
    } catch (error: unknown) {
      console.log('\n\n=================================================');
      this.logger.error(`🚨 API REJECTED THE REQUEST FOR: ${selectedModel}`);
      const err = error as {
        response?: { data?: { detail?: string } | string };
        message?: string;
      };
      const detail =
        err.response?.data && typeof err.response.data === 'object' && 'detail' in err.response.data
          ? String(err.response.data.detail)
          : typeof err.response?.data === 'string'
            ? err.response.data
            : err.message || 'Unknown error';
      this.logger.error(detail);
      console.log('=================================================\n\n');

      throw new Error(`API request failed for model: ${selectedModel}`);
    }
  }
}
