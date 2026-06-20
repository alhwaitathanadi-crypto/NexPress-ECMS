import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ArticlesService } from '../src/articles/articles.service';
import { TrendsService } from '../src/trends/trends.service';
import { AdsService } from '../src/ads/ads.service';
import { AnalyticsService } from '../src/analytics/analytics.service';

/**
 * Standalone verification script to test service-level data without HTTP overhead.
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const articlesService = app.get(ArticlesService);
  const trendsService = app.get(TrendsService);
  const adsService = app.get(AdsService);
  const analyticsService = app.get(AnalyticsService);

  console.log('--- VERIFYING ANALYTICS & TRENDS (GLOBAL CONTEXT) ---');

  // 1. Verify Articles Stats
  try {
    const stats = await articlesService.getStats();
    console.log('✅ Articles Stats (Global):', stats);
  } catch (e) {
    console.error('❌ Articles Stats Error:', e.message);
  }

  // 2. Verify Top Articles
  try {
    const top = await articlesService.getTopArticles(undefined, 2);
    console.log('✅ Top Articles (Global, limit 2):', top.length);
  } catch (e) {
    console.error('❌ Top Articles Error:', e.message);
  }

  // 3. Verify WORLD Trends
  try {
    const trends = await trendsService.findAll('WORLD');
    console.log('✅ WORLD Trends:', trends.length);
  } catch (e) {
    console.error('❌ WORLD Trends Error:', e.message);
  }

  // 4. Verify Ads Stats (Global)
  try {
    const adsStats = await adsService.getStatsOverview(undefined);
    console.log('✅ Ads Stats (Global):', adsStats.scope, adsStats.overview);
  } catch (e) {
    console.error('❌ Ads Stats Error:', e.message);
  }

  // 5. Verify Analytics Overview (Global)
  try {
    const analyticsOverview = await analyticsService.getOverview(undefined);
    console.log('✅ Analytics Overview (Global):', analyticsOverview);
  } catch (e) {
    console.error('❌ Analytics Overview Error:', e.message);
  }

  // 6. Verify WordPress Import (Should fail without siteId)
  try {
    await articlesService.importFromWordPress('http://example.com', 'user', 'pass', '', '');
    console.error('❌ WordPress Import: Should have failed without siteId!');
  } catch (e) {
    console.log('✅ WordPress Import: Correctly failed without siteId:', e.message);
  }

  await app.close();
  process.exit(0);
}

bootstrap();
