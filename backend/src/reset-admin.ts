import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { User } from './users/entities/user.entity';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const userRepo = dataSource.getRepository(User);

  const email = 'admin@news.com';
  const newPassword = 'Admin123';
  
  const user = await userRepo.findOne({ where: { email } });
  if (user) {
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await userRepo.save(user);
    console.log(`Password reset for ${email} to ${newPassword}`);
  } else {
    console.log(`User ${email} not found.`);
  }
  
  await app.close();
}

bootstrap().catch(err => {
  console.error(err);
  process.exit(1);
});
