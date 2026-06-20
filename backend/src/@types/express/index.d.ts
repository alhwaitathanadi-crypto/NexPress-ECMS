import { Site } from '../../sites/entities/site.entity';

declare global {
  namespace Express {
    interface Request {
      site?: Site;
      siteId?: string;
      tenantId?: string;
    }
  }
}
