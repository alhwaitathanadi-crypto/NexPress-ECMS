import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class RecaptchaService {
  private readonly GOOGLE_RECAPTCHA_URL =
    'https://www.google.com/recaptcha/api/siteverify';

  async verify(token: string, secretKey: string): Promise<boolean> {
    if (!token || !secretKey) {
      return false;
    }

    try {
      const response = await axios.post(this.GOOGLE_RECAPTCHA_URL, null, {
        params: {
          secret: secretKey,
          response: token,
        },
      });

      const { success, score } = response.data;

      // reCAPTCHA v3 returns a score (0.0 to 1.0)
      // We can decide on a threshold, e.g., 0.5
      return success && score >= 0.5;
    } catch (error) {
      console.error('reCAPTCHA verification error:', error);
      return false;
    }
  }
}
