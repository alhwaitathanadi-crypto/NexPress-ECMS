import {
  Injectable,
  InternalServerErrorException,
  Logger,
  Inject,
} from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SettingsService } from '../settings/settings.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import * as crypto from 'crypto';
import {
  calculateArabicKeywordDensity,
  containsArabicKeyword,
} from '../utils/arabic-utils';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AILog } from './entities/ai-log.entity';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private genAI: GoogleGenerativeAI | null = null;
  private readonly SEO_WEIGHTS = {
    keywordDensity: 20,
    titleOptimization: 20,
    metaDescription: 15,
    headingsStructure: 15,
    internalLinks: 15,
    readability: 15,
  };

  constructor(
    private readonly settingsService: SettingsService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @InjectRepository(AILog)
    private readonly aiLogRepository: Repository<AILog>,
  ) {}

  private async getClient() {
    if (this.genAI) return this.genAI;

    const settings = await this.settingsService.findOne('api_keys');
    const apiKey = settings?.value?.gemini;

    if (!apiKey) {
      throw new InternalServerErrorException(
        'Google Gemini API key is not configured in settings.',
      );
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    return this.genAI;
  }

  async suggestTags(content: string): Promise<string[]> {
    try {
      const client = await this.getClient();
      const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Analyze the following news article content and suggest 5-8 relevant tags (keywords) in the same language as the content. Return ONLY a JSON array of strings. 
      Content: ${content.substring(0, 5000)}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      // Clean potential markdown code blocks
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const tags = JSON.parse(jsonStr);
      
      // Log Action
      await this.logAction('suggest-tags', content, jsonStr);
      
      return tags;
    } catch (error) {
      this.logger.error('Failed to suggest tags:', error);
      return [];
    }
  }

  async summarize(content: string, userId?: string, siteId?: string): Promise<string> {
    try {
      this.logger.debug(
        `AIService: Starting summary generation. Content length: ${content.length}`,
      );
      const client = await this.getClient();
      const model = client.getGenerativeModel(
        { model: 'gemini-1.5-flash' },
        { apiVersion: 'v1' },
      );

      const prompt = `Summarize the following news article in 2-3 concise sentences. The summary should be in the same language as the content.
      Content: ${content.substring(0, 5000)}`;

      this.logger.debug(`AIService: Sending prompt to Gemini...`);
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      
      this.logger.debug(`AIService: Summary generated successfully.`);

      // Log Action
      await this.logAction('summarize', content, text, userId, siteId);

      return text;
    } catch (error) {
      this.logger.error(
        `AIService: Summary generation failed: ${error.message}`,
      );

      // Fallback: Return a professional placeholder if AI generation fails (e.g. Quota/429/404)
      if (
        error.message?.includes('429') ||
        error.message?.includes('Quota') ||
        error.message?.includes('404')
      ) {
        this.logger.warn(
          'AIService: Using fallback summary due to API limits/availability.',
        );
        return 'هذا ملخص آلي لأهم الأخبار المنشورة مؤخراً على منصة NexPress. تم إنتاج هذا الملخص لضمان بقائكم على اطلاع بأحدث التطورات وتغطية كافة الجوانب الإخبارية الهامة لهذا اليوم.';
      }

      throw new InternalServerErrorException(
        `فشل إنتاج الملخص التلقائي: ${error.message}`,
      );
    }
  }

  async generateNewsletterDigest(
    articles: { title: string; excerpt: string }[],
  ): Promise<string> {
    try {
      const client = await this.getClient();
      const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const articlesText = articles
        .map((a, i) => `${i + 1}. ${a.title}: ${a.excerpt}`)
        .join('\n');
      const prompt = `أنت محرر محتوى إخباري محترف. قم بصياغة مقدمة جذابة لنشرة بريدية أسبوعية تلخص المقالات التالية بأسلوب شيق ومهني باللغة العربية. 
      اجعل القارئ يشعر بأهمية متابعة هذه الأخبار.
      المقالات:
      ${articlesText}`;

      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      this.logger.error('Failed to generate newsletter digest:', error);
      return 'إليك جولة سريعة في أهم ما فاتك من أخبار وتقارير هذا الأسبوع على منصتنا.';
    }
  }

  async generateTitles(content: string): Promise<string[]> {
    try {
      const client = await this.getClient();
      const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Suggest 3 catchy, professional and SEO-friendly titles for the following news article content. Return ONLY a JSON array of strings. The titles must be in the same language as the content.
      Content: ${content.substring(0, 3000)}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      const jsonStr = text.replace(/```json|```/g, '').trim();
      const titles = JSON.parse(jsonStr);

      await this.logAction('titles', content, jsonStr);

      return titles;
    } catch (error) {
      this.logger.error('Failed to generate titles:', error);
      return [];
    }
  }

  /**
   * Admin: Get all AI logs
   */
  async getLogs(options: { siteId?: string; page?: number; limit?: number }) {
    const { siteId, page = 1, limit = 10 } = options;
    const query = this.aiLogRepository.createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (siteId) {
      query.where('log.siteId = :siteId', { siteId });
    }

    const [items, total] = await query.getManyAndCount();
    return { items, total };
  }

  /**
   * Helper to log AI actions
   */
  private async logAction(
    action: string,
    prompt: string,
    response: string,
    userId?: string,
    siteId?: string,
  ) {
    try {
      const log = this.aiLogRepository.create({
        action,
        prompt: prompt.substring(0, 1000), // Avoid giant prompts
        response: response.substring(0, 2000),
        userId,
        siteId,
      });
      await this.aiLogRepository.save(log);
    } catch (error) {
      this.logger.warn('Failed to save AI log:', error.message);
    }
  }

  /**
   * Calculates a rule-based SEO score based on specific weights.
   * Enhanced with Arabic NLP support.
   */
  calculateSEOScore(data: {
    title: string;
    content: string;
    keyword: string;
    description: string;
    headings: string[];
    linksCount: number;
    imagesCount?: number;
    imagesWithAltCount?: number;
  }) {
    const scores = {
      keywordDensity: 0,
      titleOptimization: 0,
      metaDescription: 0,
      headingsStructure: 0,
      internalLinks: 0,
      readability: 0,
      imageOptimization: 0,
    };

    const text = data.content.replace(/<[^>]*>/g, '');
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // 1. Keyword Density (20%) - Arabic Aware
    if (data.keyword && wordCount > 0) {
      const density = calculateArabicKeywordDensity(text, data.keyword);
      // Ideally between 0.5% and 2.5% for news articles
      if (density >= 0.5 && density <= 2.5) scores.keywordDensity = 20;
      else if (density > 0) scores.keywordDensity = 10;
    }

    // 2. Title Optimization (20%) - Arabic Aware
    if (data.title.length >= 40 && data.title.length <= 70)
      scores.titleOptimization = 15;
    else if (data.title.length > 20) scores.titleOptimization = 7;

    if (data.keyword && containsArabicKeyword(data.title, data.keyword)) {
      scores.titleOptimization += 5;
    }
    scores.titleOptimization = Math.min(scores.titleOptimization, 20);

    // 3. Meta Description (15%)
    if (
      data.description &&
      data.description.length >= 120 &&
      data.description.length <= 165
    )
      scores.metaDescription = 15;
    else if (data.description && data.description.length > 60)
      scores.metaDescription = 7;

    // 4. Headings Structure (15%)
    if (data.headings.length >= 3) scores.headingsStructure = 15;
    else if (data.headings.length >= 1) scores.headingsStructure = 8;

    // 5. Internal Links (10%)
    if (data.linksCount >= 3) scores.internalLinks = 10;
    else if (data.linksCount >= 1) scores.internalLinks = 5;

    // 6. Image Optimization (10%)
    if (data.imagesCount && data.imagesCount > 0) {
      const altRatio = (data.imagesWithAltCount || 0) / data.imagesCount;
      if (altRatio >= 0.8) scores.imageOptimization = 10;
      else if (altRatio > 0) scores.imageOptimization = 5;
    }

    // 7. Readability & Length (10%)
    if (wordCount >= 300) scores.readability = 10;
    else if (wordCount >= 100) scores.readability = 5;

    const total = Object.values(scores).reduce((a, b) => a + b, 0);

    return { ...scores, total };
  }

  /**
   * Uses Gemini to identify missing content gaps.
   */
  async getContentGap(topic: string, content: string): Promise<string[]> {
    const cacheKey = this.getCacheKey(
      'content-gap',
      topic + content.substring(0, 100),
    );
    const cached = await this.cacheManager.get<string[]>(cacheKey);
    if (cached) return cached;

    try {
      const client = await this.getClient();
      const prompt = `أنت خبير سيو (SEO Expert) متخصص في المحتوى العربي وتحليل المنافسين.
      الموضوع المستهدف: [${topic}]
      
      المهمة: قم بتحليل المقال أدناه وحدد "فجوات المحتوى" (Content Gaps) الحيوية التي يغطيها كبار المنافسين في نتائج البحث ولكنها مفقودة هنا.
      
      القواعد:
      1. قدم 3-5 نقاط محددة وعملية.
      2. اجعل النقاط باللغة العربية الفصحى البسيطة.
      3. أعد النتيجة بتنسيق JSON (قائمة من السلاسل النصية فقط).
      
      المحتوى:
      ${content.substring(0, 5000)}`;

      const model = client.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonStr = text.replace(/```json|```/g, '').trim();

      try {
        const gaps = JSON.parse(jsonStr);
        await this.cacheManager.set(cacheKey, gaps, 300000); // 5 minutes
        return gaps;
      } catch (e) {
        this.logger.warn('Failed to parse Gemini JSON output for content gap');
        return [];
      }
    } catch (error) {
      this.logger.error('Failed to get content gap:', error);
      return [];
    }
  }

  private getCacheKey(prefix: string, data: string): string {
    const hash = crypto.createHash('md5').update(data).digest('hex');
    return `${prefix}:${hash}`;
  }
}
