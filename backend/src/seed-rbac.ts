import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { DataSource } from 'typeorm';
import { Role } from './users/entities/role.entity';
import { Permission } from './users/entities/permission.entity';
import { PERMISSIONS } from './users/constants/permissions.constant';
import * as bcrypt from 'bcrypt';
import { User } from './users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const usersService = app.get(UsersService);

  const roleRepo = dataSource.getRepository(Role);
  const permRepo = dataSource.getRepository(Permission);
  const userRepo = dataSource.getRepository(User);

  console.log('Seeding Permissions...');
  const perms: Record<string, Permission> = {};
  for (const [key, name] of Object.entries(PERMISSIONS)) {
    let perm = await permRepo.findOne({ where: { name } });
    if (!perm) {
      perm = permRepo.create({ name, description: `Permission to ${name}` });
      await permRepo.save(perm);
    }
    perms[key] = perm;
  }

  // Add a special 'all' permission for Admin
  let allPerm = await permRepo.findOne({ where: { name: 'all' } });
  if (!allPerm) {
    allPerm = permRepo.create({
      name: 'all',
      description: 'Full system access',
    });
    await permRepo.save(allPerm);
  }

  console.log('Seeding Roles...');
  const rolesData = [
    { name: 'ADMIN', perms: [allPerm] },
    {
      name: 'EDITOR',
      perms: [
        perms.ARTICLES_VIEW,
        perms.ARTICLES_EDIT_ANY,
        perms.ARTICLES_PUBLISH,
        perms.ARTICLES_DELETE,
        perms.ARTICLES_APPROVE,
        perms.ARTICLES_REJECT,
        perms.TASKS_ASSIGN,
        perms.TASKS_VIEW,
      ],
    },
    {
      name: 'JOURNALIST',
      perms: [
        perms.ARTICLES_CREATE,
        perms.ARTICLES_EDIT_OWN,
        perms.ARTICLES_SUBMIT,
        perms.ARTICLES_VIEW,
        perms.TASKS_VIEW,
      ],
    },
    {
      name: 'VIEWER',
      perms: [
        perms.ARTICLES_VIEW,
      ],
    },
  ];

  const roles: Record<string, Role> = {};
  for (const r of rolesData) {
    let role = await roleRepo.findOne({
      where: { name: r.name },
      relations: ['permissions'],
    });
    if (!role) {
      role = roleRepo.create({ name: r.name, permissions: r.perms });
    } else {
      role.permissions = r.perms;
    }
    await roleRepo.save(role);
    roles[r.name] = role;
  }

  console.log('Seeding Default Users...');
  const defaultPassword = 'Admin123';
  const usersData = [
    { email: 'admin@news.com', fullName: 'System Admin', role: roles.ADMIN },
    { email: 'editor@news.com', fullName: 'Senior Editor', role: roles.EDITOR },
    { email: 'journalist@news.com', fullName: 'Lead Journalist', role: roles.JOURNALIST },
    { email: 'viewer@news.com', fullName: 'Guest Viewer', role: roles.VIEWER },
  ];

  for (const u of usersData) {
    let user = await userRepo.findOne({ where: { email: u.email } });
    if (!user) {
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      user = userRepo.create({
        email: u.email,
        fullName: u.fullName,
        passwordHash,
        role: u.role,
        roleId: u.role.id,
      });
      await userRepo.save(user);
      console.log(`Created user: ${u.email}`);
    } else {
      user.role = u.role;
      user.roleId = u.role.id;
      await userRepo.save(user);
      console.log(`Updated user role: ${u.email}`);
    }
  }

  console.log('RBAC Seeding completed successfully!');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
