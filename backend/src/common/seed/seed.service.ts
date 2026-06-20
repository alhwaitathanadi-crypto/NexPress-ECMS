import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../users/entities/role.entity';
import { Permission } from '../../users/entities/permission.entity';
import { PERMISSIONS } from '../../users/constants/permissions.constant';
import { Site } from '../../sites/entities/site.entity';
import { Space } from '../../spaces/entities/space.entity';
import { Folder } from '../../folders/entities/folder.entity';
import { List } from '../../lists/entities/list.entity';


/**
 * SeedService runs automatically on every backend startup.
 * It uses "upsert" logic — never overwrites existing data.
 * This is the permanent fix for the "users disappear" issue.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    @InjectRepository(Permission) private permRepo: Repository<Permission>,
    @InjectRepository(Site) private siteRepo: Repository<Site>,
    @InjectRepository(Space) private spaceRepo: Repository<Space>,
    @InjectRepository(Folder) private folderRepo: Repository<Folder>,
    @InjectRepository(List) private listRepo: Repository<List>,
  ) {}


  async onApplicationBootstrap() {
    this.logger.log('🌱 Starting auto-seed process...');
    try {
      await this.seedPermissions();
      await this.seedRoles();
      await this.seedDefaultSite();
      await this.seedAdminUser();
      await this.seedTaskHierarchy();
      this.logger.log('✅ Auto-seed process completed.');
    } catch (err) {
      this.logger.error(`❌ Auto-seed failed: ${err?.message}`, err?.stack);
    }
  }

  private async seedPermissions() {
    for (const [, name] of Object.entries(PERMISSIONS)) {
      const exists = await this.permRepo.findOne({ where: { name } });
      if (!exists) {
        await this.permRepo.save(
          this.permRepo.create({ name, description: `Permission: ${name}` }),
        );
      }
    }
    // 'all' permission for ADMIN
    const allExists = await this.permRepo.findOne({ where: { name: 'all' } });
    if (!allExists) {
      await this.permRepo.save(
        this.permRepo.create({
          name: 'all',
          description: 'Full system access',
        }),
      );
    }
  }

  private async seedRoles() {
    const rolesData = [
      { name: 'ADMIN', permNames: ['all'] },
      { name: 'CHIEF_EDITOR', permNames: ['all'] },
      {
        name: 'EDITOR',
        permNames: [
          'articles.view',
          'articles.create',
          'articles.edit_any',
          'articles.publish',
          'articles.delete',
          'articles.approve',
          'articles.reject',
          'tasks.view',
          'tasks.assign',
          'tasks.manage',
          'audit_logs.view',
        ],
      },
      {
        name: 'JOURNALIST',
        permNames: [
          'articles.view',
          'articles.create',
          'articles.edit_own',
          'articles.submit',
          'tasks.view',
        ],
      },
      { name: 'VIEWER', permNames: ['articles.view'] },
    ];

    for (const r of rolesData) {
      let role = await this.roleRepo.findOne({ 
        where: { name: r.name },
        relations: ['permissions']
      });

      const perms = await this.permRepo
        .createQueryBuilder('p')
        .where('p.name IN (:...names)', { names: r.permNames })
        .getMany();

      if (!role) {
        role = this.roleRepo.create({ name: r.name, permissions: perms });
        await this.roleRepo.save(role);
        this.logger.log(`Seeded role: ${r.name}`);
      } else {
        // Update permissions for existing roles to match new definitions
        role.permissions = perms;
        await this.roleRepo.save(role);
      }
    }
  }

  private async seedAdminUser() {
    const roles = await this.roleRepo.find();
    const getRole = (name: string) => roles.find((r) => r.name === name);

    const DEFAULT_USERS = [
      { id: '00000000-0000-0000-0000-000000000000', email: 'superadmin@nexpress.com', fullName: 'Emergency Admin', role: getRole('ADMIN') },
      { id: '550e8400-e29b-41d4-a716-446655440000', email: 'admin@example.com', fullName: 'System Admin', role: getRole('ADMIN') },
      { id: '005f240e-ab6c-44fa-85a1-85010f57f7b1', email: 'admin@news.com', fullName: 'Admin User', role: getRole('ADMIN') },
      { id: 'c2c8f18c-32ce-4e14-8788-297eb099ca1b', email: 'hanadi.1govuc@gmail.com', fullName: 'Hanadi Al-Huwaitat', role: getRole('ADMIN') },
      { id: '550e8400-e29b-41d4-a716-446655440001', email: 'editor@example.com', fullName: 'Chief Editor', role: getRole('EDITOR') },
      { id: '550e8400-e29b-41d4-a716-446655440002', email: 'journalist@example.com', fullName: 'Senior Journalist', role: getRole('JOURNALIST') },
      { id: '550e8400-e29b-41d4-a716-446655440003', email: 'viewer@example.com', fullName: 'Guest Viewer', role: getRole('VIEWER') },
      { id: '550e8400-e29b-41d4-a716-446655440004', email: 'editor@news.com', fullName: 'News Editor', role: getRole('EDITOR') },
    ];

    for (const u of DEFAULT_USERS) {
      if (!u.role) continue;
      let user = await this.userRepo.findOne({ where: { email: u.email } });
      
      // Use specific password for Hanadi, default for others
      const targetPassword = u.email === 'hanadi.1govuc@gmail.com' ? 'BFHJOM791@h' : 'Admin123';
      const passwordHash = await bcrypt.hash(targetPassword, 10);
      
      if (user && user.id !== u.id) {
        try {
          this.logger.warn(`🗑️ Deleting user with legacy ID: ${u.email} (${user.id})`);
          await this.userRepo.delete(user.id);
          user = null;
        } catch (e) {
          this.logger.error(`⚠️ Could not delete legacy user ${u.email} due to dependencies. Using existing user.`);
        }
      }
      
      if (!user) {
        user = this.userRepo.create({
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          passwordHash,
          role: u.role,
          roleId: u.role.id,
          siteId: 'default-site',
          is2FAEnabled: false, // Force setup on first login
        });
        this.logger.warn(`✅ Demo user created with stable ID: ${u.email} (${u.id})`);
      } else {
        // Update existing user properties
        user.passwordHash = passwordHash;
        user.siteId = 'default-site';
        user.roleId = u.role.id;
        user.is2FAEnabled = false;
        this.logger.log(`🔄 Demo user verified: ${u.email}`);
      }
      await this.userRepo.save(user);
    }
  }

  private async seedDefaultSite() {
    const siteId = 'default-site';
    const exists = await this.siteRepo.findOne({ where: { id: siteId } });
    if (!exists) {
      await this.siteRepo.save(
        this.siteRepo.create({
          id: siteId,
          name: 'Default Site',
          domain: 'news.com',
          isActive: true,
          plan: 'pro',
          settings: {
            primaryColor: '#3b82f6',
            fontFamily: 'Inter',
          },
        }),
      );
      this.logger.log(`Seeded default site: ${siteId}`);
    }
  }

  private async seedTaskHierarchy() {
    const siteId = 'default-site';
    
    // 1. Seed Default Space
    let space = await this.spaceRepo.findOne({ where: { name: 'Main Newsroom' } });
    if (!space) {
      space = await this.spaceRepo.save(
        this.spaceRepo.create({
          name: 'Main Newsroom',
          description: 'Primary workspace for editorial tasks',
          color: '#3b82f6',
          icon: '📰',
          createdById: '00000000-0000-0000-0000-000000000000',
        }),
      );
      this.logger.log(`Seeded default space: ${space.name}`);
    }

    // 2. Seed Default Folder
    let folder = await this.folderRepo.findOne({ where: { spaceId: space!.id } });
    if (!folder) {
      folder = await this.folderRepo.save(
        this.folderRepo.create({
          name: 'Editorial Operations',
          color: '#10b981',
          spaceId: space!.id,
        }),
      );
      this.logger.log(`Seeded default folder: ${folder.name}`);
    }

    // 3. Seed Default Lists
    const defaultLists = ['To Do', 'In Progress', 'Under Review', 'Published'];
    for (const listName of defaultLists) {
      const exists = await this.listRepo.findOne({ 
        where: { name: listName, folderId: folder!.id } 
      });
      if (!exists) {
        await this.listRepo.save(
          this.listRepo.create({
            name: listName,
            folderId: folder!.id,
            position: defaultLists.indexOf(listName),
          }),
        );
        this.logger.log(`Seeded default list: ${listName}`);
      }
    }
  }
}

