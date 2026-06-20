import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { Site } from '../sites/entities/site.entity';
import { User } from '../users/entities/user.entity';
import { Role } from '../users/entities/role.entity';
import { Tenant } from './entities/tenant.entity';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { DataSource } from 'typeorm';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Site)
    private readonly siteRepository: Repository<Site>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly dataSource: DataSource,
  ) {}

  async register(dto: RegisterTenantDto) {
    // 1. Check if domain is already taken
    const existingSite = await this.siteRepository.findOne({
      where: { domain: dto.domain },
    });
    if (existingSite) {
      throw new ConflictException(`Domain ${dto.domain} is already in use.`);
    }

    // 2. Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException(
        `User with email ${dto.email} already exists.`,
      );
    }

    // 3. Find ADMIN role
    const adminRole = await this.roleRepository.findOne({
      where: { name: 'ADMIN' },
    });
    if (!adminRole) {
      throw new NotFoundException(
        'ADMIN role not found. Please run seed first.',
      );
    }

    // --- Start Transaction ---
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 4. Create Tenant
      const tenant = queryRunner.manager.create(Tenant, {
        name: dto.companyName || dto.siteName,
        slug: dto.domain.split('.')[0], // Subdomain part
        status: 'trial',
        plan: 'starter',
      });
      const savedTenant = await queryRunner.manager.save(tenant);

      // 5. Create Site
      const site = queryRunner.manager.create(Site, {
        name: dto.siteName,
        domain: dto.domain,
        tenantId: savedTenant.id,
        tenant: savedTenant,
        plan: 'starter',
        limits: {
          maxUsers: 3,
          maxStorageGB: 5,
          aiCreditsPerMonth: 100,
        },
      });
      const savedSite = await queryRunner.manager.save(site);

      // 6. Create Admin User
      const passwordHash = await bcrypt.hash(dto.password, 10);
      const user = queryRunner.manager.create(User, {
        email: dto.email,
        passwordHash,
        fullName: `${dto.firstName} ${dto.lastName}`,
        role: adminRole,
        roleId: adminRole.id,
        siteId: savedSite.id,
      });
      await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();

      return {
        message: 'Tenant and Site created successfully.',
        tenantId: savedTenant.id,
        siteId: savedSite.id,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async checkAvailability(domain: string): Promise<{ available: boolean }> {
    const site = await this.siteRepository.findOne({ where: { domain } });
    return { available: !site };
  }
}
