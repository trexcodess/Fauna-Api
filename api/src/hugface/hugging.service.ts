import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface ChatMessage {
  role: string;
  content:
    | string
    | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

interface HuggingFacePayload {
  model: string;
  messages: ChatMessage[];
  max_tokens: number;
  temperature: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  stream: boolean;
}

interface HuggingFaceChoice {
  message: {
    content: string;
  };
}

interface HuggingFaceResponse {
  choices: HuggingFaceChoice[];
}

@Injectable()
export class HuggingFaceService {
  private readonly logger = new Logger(HuggingFaceService.name);
  private readonly apiKey: string;
  private readonly baseApiUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('HUGGINGFACE_API_KEY') || '';
    this.baseApiUrl =
      this.configService.get<string>('HUGGINGFACE_API_URL') ||
      'https://router.huggingface.co/v1/chat/completions';
  }

  async generateResponse(prompt: string, imageData?: string): Promise<string> {
    const selectedModel =
      this.configService.get<string>('HUGGINGFACE_MODEL') ||
      'HuggingFaceH4/zephyr-7b-beta';

    let messageContent: ChatMessage['content'] = prompt;

    if (imageData) {
      messageContent = [
        {
          type: 'text',
          text: `Analyze the attached visual sample for biometric or identity-related patterns: ${prompt}`,
        },
        {
          type: 'image_url',
          image_url: { url: imageData },
        },
      ];
    }

    const payload: HuggingFacePayload = {
      model: selectedModel,
      messages: [{ role: 'user', content: messageContent }],
      max_tokens: 2048,
      temperature: 0.2,
      top_p: 1.0,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
      stream: false,
    };

    try {
      this.logger.log(`Sending request to Hugging Face model: ${selectedModel}`);

      const response = await axios.post<HuggingFaceResponse>(
        this.baseApiUrl,
        payload,
        {
          headers: {
            Authorization: this.apiKey ? `Bearer ${this.apiKey}` : undefined,
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );

      const content = response.data.choices[0]?.message.content;
      return content || '';
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { error?: string; detail?: string } | string };
        message?: string;
      };
      const detail =
        typeof err.response?.data === 'string'
          ? err.response.data
          : typeof err.response?.data === 'object' && err.response.data
            ? err.response.data.error || err.response.data.detail || 'Unknown Hugging Face error'
            : err.message || 'Unknown error';

      this.logger.error(`Hugging Face API request failed: ${detail}`);
      throw new Error(`Hugging Face request failed: ${detail}`);
    }
  }
}
