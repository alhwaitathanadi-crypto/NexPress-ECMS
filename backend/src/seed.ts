import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { UserRole } from './users/enums/user-role.enum';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const adminEmail = 'admin@news.com';
  const adminPassword = 'Admin123';

  const existingAdmin = await usersService.findByEmail(adminEmail);
  if (existingAdmin) {
    console.log('Admin user already exists.');
  } else {
    await usersService.create({
      email: adminEmail,
      password: adminPassword,
      role: UserRole.ADMIN,
      fullName: 'System Admin',
    });
    console.log('Admin user created successfully!');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
  }

  await app.close();
}
bootstrap();
