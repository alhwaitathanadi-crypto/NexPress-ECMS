import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIService } from './ai.service';
import axios from 'axios';

@Injectable()
export class AIImageService {
  private readonly logger = new Logger(AIImageService.name);
  private readonly unsplashAccessKey: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly aiService: AIService,
  ) {
    this.unsplashAccessKey =
      this.configService.get<string>('UNSPLASH_ACCESS_KEY') || '';
  }

  /**
   * Generates or fetches an image based on article content.
   * Logic: Gemini for Prompt -> Unsplash for Image (Fallback mechanism)
   */
  async generateFeaturedImage(content: string, title: string): Promise<string> {
    try {
      // 1. Generate a descriptive English prompt using Gemini
      const keywords = await this.aiService.suggestTags(content);
      const searchPrompt = keywords.slice(0, 3).join(' ') + ' ' + title;

      // 2. Try to fetch from Unsplash (The most reliable free source for now)
      if (
        !this.unsplashAccessKey ||
        this.unsplashAccessKey === 'your_unsplash_key_here'
      ) {
        this.logger.warn(
          'Unsplash API key not set. Returning a high-quality placeholder.',
        );
        return `https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop`; // Generic news photo
      }

      const response = await axios.get(
        'https://api.unsplash.com/search/photos',
        {
          params: {
            query: searchPrompt,
            per_page: 1,
            orientation: 'landscape',
          },
          headers: {
            Authorization: `Client-ID ${this.unsplashAccessKey}`,
          },
        },
      );

      const photo = response.data.results[0];
      if (photo) {
        return photo.urls.regular;
      }

      return 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop';
    } catch (error) {
      this.logger.error('Failed to generate/fetch image:', error);
      return 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop';
    }
  }

  /**
   * Simulated Gemini Image Generation (For future integration)
   */
  async generateAIImage(prompt: string): Promise<string | null> {
    // This is a placeholder for when Imagen 3 via Gemini SDK is fully integrated
    // Currently, typical Gemini API provides text/multimodal input, not image output.
    this.logger.log(`Simulating AI Image Generation for: ${prompt}`);
    return null;
  }
}
