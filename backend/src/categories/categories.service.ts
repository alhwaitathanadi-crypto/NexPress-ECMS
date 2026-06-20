import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(
    data: Partial<Category> & { siteId: string },
  ): Promise<Category> {
    const slug = this.generateSlug(data.name || '');
    const where: FindOptionsWhere<Category> = { slug, siteId: data.siteId };
    if (data.parentId) where.parentId = data.parentId;

    const existing = await this.categoriesRepository.findOne({ where });
    if (existing) {
      throw new ConflictException(
        'تصنيف بنفس الاسم موجود بالفعل في هذا الموقع',
      );
    }
    const category = this.categoriesRepository.create({ ...data, slug });
    return this.categoriesRepository.save(category);
  }

  async findAll(siteId?: string): Promise<Category[]> {
    const where: FindOptionsWhere<Category> = {};
    if (siteId) where.siteId = siteId;
    return this.categoriesRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['parent', 'children'],
    });
  }

  async findOne(id: string, siteId?: string): Promise<Category> {
    const where: FindOptionsWhere<Category> = { id };
    if (siteId) where.siteId = siteId;
    const category = await this.categoriesRepository.findOne({
      where,
      relations: ['parent', 'children'],
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async update(id: string, data: Partial<Category>): Promise<Category> {
    const category = await this.findOne(id);
    if (data.name) {
      data.slug = this.generateSlug(data.name);
    }
    Object.assign(category, data);
    return this.categoriesRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    await this.categoriesRepository.remove(category);
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\u0600-\u06FFa-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
