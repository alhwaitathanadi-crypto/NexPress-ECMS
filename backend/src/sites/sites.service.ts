import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { promises as dns } from 'dns';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Site } from './entities/site.entity';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Site)
    private readonly siteRepository: Repository<Site>,
    private readonly auditService: AuditService,
  ) {}

  async create(createSiteDto: CreateSiteDto): Promise<Site> {
    if (createSiteDto.settings?.customCSS) {
      createSiteDto.settings.customCSS = this.sanitizeCSS(
        createSiteDto.settings.customCSS,
      );
    }

    try {
      const site = this.siteRepository.create(createSiteDto);
      return await this.siteRepository.save(site);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Site with this domain already exists');
      }
      throw error;
    }
  }

  async findAll(): Promise<Site[]> {
    return await this.siteRepository.find({
      order: { createdAt: 'DESC' } as any,
    });
  }

  async findOne(id: string): Promise<Site> {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        id,
      );

    let site: Site | null = null;

    if (isUuid) {
      site = await this.siteRepository.findOne({ where: { id } });
    } else {
      // Fallback for human-readable IDs (like 'default-site')
      site = await this.siteRepository.findOne({
        where: [{ id: id }, { domain: id }, { customDomain: id }],
      });
    }

    if (!site) {
      throw new NotFoundException(`Site with ID/Domain ${id} not found`);
    }
    return site;
  }

  async update(id: string, updateSiteDto: UpdateSiteDto): Promise<Site> {
    const site = await this.findOne(id);

    // Sanitize check for custom CSS
    if (updateSiteDto.settings?.customCSS) {
      updateSiteDto.settings.customCSS = this.sanitizeCSS(
        updateSiteDto.settings.customCSS,
      );
    }

    Object.assign(site, updateSiteDto);

    try {
      const updatedSite = await this.siteRepository.save(site);

      // Log the update
      await this.auditService.log({
        action: 'UPDATE_SITE',
        entityType: 'Site',
        entityId: id,
        details: { changes: updateSiteDto },
      });

      return updatedSite;
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Site with this domain already exists');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    await this.siteRepository.remove(await this.findOne(id));
  }

  async findByDomain(domain: string): Promise<Site | null> {
    // Strip port if present
    const hostname = domain.split(':')[0];
    
    return await this.siteRepository.findOne({
      where: [
        { domain: hostname },
        { customDomain: hostname },
        { domain: domain }, // Keep original as fallback
        { customDomain: domain }
      ],
    });
  }

  private sanitizeCSS(css: string): string {
    if (!css) return '';
    return css
      .replace(/javascript:/gi, '')
      .replace(/expression\(/gi, '')
      .replace(/@import/gi, '')
      .replace(/behavior:/gi, '')
      .replace(/url\s*\(\s*["']?\s*data:/gi, '');
  }

  /**
   * Verified if the custom domain points to nexpress via CNAME
   */
  async verifyDomain(id: string): Promise<boolean> {
    const site = await this.findOne(id);
    if (!site.customDomain) return false;

    try {
      const records = await dns.resolveCname(site.customDomain);
      const isVerified = records.includes('nexpress.app');

      if (isVerified && !site.domainVerified) {
        site.domainVerified = true;
        await this.siteRepository.save(site);
      }

      return isVerified;
    } catch {
      return false;
    }
  }

  /**
   * Dedicated branding update with tiered enforcement
   */
  async updateBranding(id: string, brandingData: any): Promise<Site> {
    const site = await this.findOne(id);
    const plan = site.plan?.toLowerCase();

    // 1. STARTER: No branding allowed
    if (plan === 'starter' && Object.keys(brandingData).length > 0) {
      throw new ForbiddenException(
        'Branding is not available on the Starter plan',
      );
    }

    // 2. PRO: Branding (Logo, Colors, Fonts) only
    if (plan === 'pro') {
      if (
        brandingData.settings?.customCSS ||
        brandingData.settings?.allowCustomCSS
      ) {
        throw new ForbiddenException(
          'Custom CSS is limited to the Enterprise plan',
        );
      }
    }

    // 3. ENTERPRISE: Everything + Custom CSS (Sanitized)
    if (brandingData.settings?.customCSS) {
      brandingData.settings.customCSS = this.sanitizeCSS(
        brandingData.settings.customCSS,
      );
    }

    // Apply updates gracefully to settings object
    if (brandingData.settings) {
      site.settings = {
        ...site.settings,
        ...brandingData.settings,
      };
    }

    // Apply direct fields (logo, customDomain)
    if (brandingData.logo) site.logo = brandingData.logo;
    if (brandingData.customDomain) {
      site.customDomain = brandingData.customDomain;
      site.domainVerified = false; // Reset verification on change
    }

    return await this.siteRepository.save(site);
  }
}
