import { User } from '../../users/entities/user.entity';
import { Request } from 'express';

export interface RequestWithUser extends Request {
  user: User;
  siteId?: string;
  subscriptionStatus?: {
    isSubscribed: boolean;
    isPremium: boolean;
    tier?: string;
  };
}
