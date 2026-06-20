import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('TenantsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  }, 30000); // Increase timeout for complex AppModule

  afterAll(async () => {
    await app.close();
  });

  it('/api/tenants/register (POST) - should register a new tenant', () => {
    const timestamp = Date.now();
    return request(app.getHttpServer())
      .post('/api/tenants/register')
      .send({
        email: `test-${timestamp}@nexpress.io`,
        password: 'SecurePassword123!',
        firstName: 'Test',
        lastName: 'User',
        siteName: 'Test Site',
        domain: `test-${timestamp}.nexpress.io`,
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.message).toEqual(
          'Tenant and Site created successfully.',
        );
        expect(res.body.site.domain).toBeDefined();
      });
  });

  it('/api/tenants/register (POST) - should fail with existing domain', async () => {
    const payload = {
      email: 'unique@nexpress.io',
      password: 'SecurePassword123!',
      firstName: 'Test',
      lastName: 'User',
      siteName: 'Test Site',
      domain: 'duplicate.nexpress.io',
    };

    // First one passes
    await request(app.getHttpServer())
      .post('/api/tenants/register')
      .send(payload);

    // Second one fails
    return request(app.getHttpServer())
      .post('/api/tenants/register')
      .send(payload)
      .expect(409);
  });
});
