import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { User } from './users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const userRepo = dataSource.getRepository(User);

  const mappings = [
    { from: 'System Admin', to: 'مدير النظام' },
    { from: 'Chief Editor', to: 'رئيس التحرير' },
    { from: 'Senior Editor', to: 'محرر أول' },
    { from: 'Lead Reporter', to: 'كبير المراسلين' },
    { from: 'Fact Checker', to: 'مدقق حقائق' },
    { from: 'Arabic Proofreader', to: 'مدقق لغوي' },
    { from: 'SEO Specialist', to: 'خبير سيو' },
    { from: 'Content Publisher', to: 'ناشر محتوى' },
  ];

  console.log('Updating user names for localization...');

  for (const m of mappings) {
    const users = await userRepo.find({ where: { fullName: m.from } });
    for (const user of users) {
      user.fullName = m.to;
      await userRepo.save(user);
      console.log(`Updated: ${m.from} -> ${m.to}`);
    }
  }

  console.log('User name update completed.');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Update failed:', err);
  process.exit(1);
});
