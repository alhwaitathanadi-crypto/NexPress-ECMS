import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Article } from './src/articles/entities/article.entity';
import { User } from './src/users/entities/user.entity';
import { Site } from './src/sites/entities/site.entity';
import { Category } from './src/categories/entities/category.entity';
import { Author } from './src/authors/entities/author.entity';
import { Tag } from './src/tags/entities/tag.entity';

dotenv.config();

async function checkArticles() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [Article, User, Site, Category, Author, Tag],
    synchronize: false,
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('Database connected.');
    const articleRepo = dataSource.getRepository(Article);
    const count = await articleRepo.count();
    console.log(`Total articles in DB: ${count}`);
    
    if (count > 0) {
      const first = await articleRepo.findOne({ select: ['id', 'title', 'siteId'], where: {} });
      console.log('First article:', first);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await dataSource.destroy();
  }
}

checkArticles();
