import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import helmet from 'helmet';
import compression from 'compression';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { SanitizationPipe } from './common/pipes/sanitization.pipe';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
      rawBody: true,
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);
    const isProduction = process.env.NODE_ENV === 'production';

    // Set global prefix
    app.setGlobalPrefix('api', { exclude: ['swagger'] });

    const allowedOrigins = configService.get<string>('ALLOWED_ORIGINS')?.split(',') || [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ];

    // CORS Configuration (Strict)
    app.enableCors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl) or if origin is whitelisted
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'x-site-id', 'x-site-domain', 'x-tenant-id'],
    });

    // Global Exception Filter
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.use(helmet());
    app.use(compression());

    // Validation & Sanitization
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
      new SanitizationPipe(),
    );

    // Swagger Configuration (Professional API Docs)
    const config = new DocumentBuilder()
      .setTitle('NexPress Security ECMS API')
      .setDescription('Core Security Services for NexPress ECMS Platform')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication & Authorization')
      .addTag('audit', 'Security Auditing')
      .addTag('users', 'User Management')
      .build();
    
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
      customSiteTitle: 'NexPress API Security Portal',
    });

    const port = configService.get('PORT') || 10000;
    await app.listen(port, '0.0.0.0');

    logger.log(`🚀 Application successfully started on port: ${port}`);
  } catch (err) {
    console.error('❌ FATAL STARTUP ERROR:', err);
    process.exit(1);
  }
}

bootstrap().catch(err => {
  console.error('❌ UNHANDLED BOOTSTRAP ERROR:', err);
  process.exit(1);
});
