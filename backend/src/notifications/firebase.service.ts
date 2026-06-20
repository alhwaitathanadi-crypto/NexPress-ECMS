import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private firebaseApp: admin.app.App | null = null;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const serviceAccountVar = this.configService.get<string>(
      'FIREBASE_SERVICE_ACCOUNT',
    );

    if (serviceAccountVar) {
      try {
        const serviceAccount = JSON.parse(serviceAccountVar);
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        this.logger.log(
          'Firebase Admin SDK initialized successfully via environment variable',
        );
        return;
      } catch (error) {
        this.logger.error(
          `Failed to initialize Firebase Admin SDK from environment variable: ${error.message}`,
        );
      }
    }

    const serviceAccountPath = path.join(
      process.cwd(),
      'firebase-service-account.json',
    );

    if (fs.existsSync(serviceAccountPath)) {
      try {
        const serviceAccount = JSON.parse(
          fs.readFileSync(serviceAccountPath, 'utf8'),
        );
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        this.logger.log(
          'Firebase Admin SDK initialized successfully via service account file',
        );
      } catch (error) {
        this.logger.error(
          `Failed to initialize Firebase Admin SDK from file: ${error.message}`,
        );
      }
    } else {
      this.logger.warn(
        'Firebase service account file or environment variable not found. Push notifications will be disabled.',
      );
    }
  }

  async sendPushNotification(
    token: string,
    title: string,
    body: string,
    data?: any,
  ) {
    if (!this.firebaseApp) {
      this.logger.warn('Push notification skipped: Firebase not initialized');
      return;
    }

    try {
      const message: admin.messaging.Message = {
        notification: { title, body },
        token,
        data: data || {},
        android: {
          priority: 'high',
          notification: { sound: 'default' },
        },
        apns: {
          payload: {
            aps: { sound: 'default' },
          },
        },
      };

      const response = await admin.messaging().send(message);
      this.logger.log(`Successfully sent push notification: ${response}`);
      return response;
    } catch (error) {
      this.logger.error(`Error sending push notification: ${error.message}`);
      throw error;
    }
  }
}
