import { Injectable, NestMiddleware, NotFoundException, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Site } from '../../sites/entities/site.entity';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger('TenantMiddleware');

  constructor(
    @InjectRepository(Site)
    private readonly siteRepository: Repository<Site>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const host = req.hostname;
    const siteIdHeader = req.headers['x-site-id'] as string;
    const siteDomainHeader = req.headers['x-site-domain'] as string;

    this.logger.debug(`>>> INCOMING REQUEST: ${req.method} ${req.url} | Host: ${host} | SiteHeader: ${siteIdHeader}`);

    let site = null;

    // 1. Try Lookup by Site ID (UUID) - Most robust for authenticated SaaS requests
    if (siteIdHeader && siteIdHeader !== 'null' && siteIdHeader !== 'undefined') {
      site = await this.siteRepository.findOne({
        where: { id: siteIdHeader, isActive: true },
      });
      if (site) {
        this.logger.debug(`Site found by ID header: ${siteIdHeader}`);
      }
    }

    // 2. Try Lookup by Domain - Classic multi-tenant approach
    if (!site) {
      const siteDomain = siteDomainHeader || host;
      site = await this.siteRepository.findOne({
        where: [
          { domain: siteDomain, isActive: true },
          { customDomain: siteDomain, isActive: true, domainVerified: true },
        ],
      });
      if (site) {
        this.logger.debug(`Site found by domain: ${siteDomain}`);
      }
    }

    // 3. Dev Fallback for localhost
    if (!site && (host === 'localhost' || host === '127.0.0.1')) {
      const defaultSite = await this.siteRepository.findOne({ where: {} });
      if (defaultSite) {
        this.logger.warn(`Using default fallback site: ${defaultSite.name}`);
        (req as any)['site'] = defaultSite;
        (req as any)['siteId'] = defaultSite.id;
        (req as any)['tenantId'] = defaultSite.tenantId;
        return next();
      }
    }

    if (!site) {
      const isGlobalRequest = siteIdHeader === 'null' || siteIdHeader === 'undefined' || !siteIdHeader;
      
      if (isGlobalRequest) {
        // Allow global requests to proceed without a site context
        return next();
      }

      this.logger.error(`Site context NOT FOUND for host: ${host}, x-site-id: ${siteIdHeader}`);
      throw new NotFoundException(
        `Site context could not be determined for host: ${host}`,
      );
    }

    // Attach site context to request object
    (req as any)['site'] = site;
    (req as any)['siteId'] = site?.id;
    (req as any)['tenantId'] = site?.tenantId;

    next();
  }
}
