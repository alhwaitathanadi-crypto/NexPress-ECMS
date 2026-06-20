import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
  ) {}

  async create(data: {
    name: string;
    description?: string;
    siteId: string;
  }): Promise<Tag> {
    const slug = this.generateSlug(data.name);

    // Check if tag already exists in this site
    const existing = await this.tagsRepository.findOne({
      where: { siteId: data.siteId, slug },
    });
    if (existing) {
      throw new ConflictException(
        'Tag with this name already exists in this site',
      );
    }

    const tag = this.tagsRepository.create({ ...data, slug });
    return await this.tagsRepository.save(tag);
  }

  async findAll(siteId?: string): Promise<Tag[]> {
    return await this.tagsRepository.find({
      where: siteId ? { siteId } : {},
      order: { name: 'ASC' },
      relations: ['articles'],
    });
  }

  async findOne(id: string, siteId?: string): Promise<Tag> {
    const tag = await this.tagsRepository.findOne({
      where: siteId ? { id, siteId } : { id },
      relations: ['articles'],
    });
    if (!tag) {
      throw new NotFoundException(`Tag #${id} not found`);
    }
    return tag;
  }

  async update(id: string, siteId: string, data: Partial<Tag>): Promise<Tag> {
    const tag = await this.findOne(id, siteId);
    if (data.name) {
      data.slug = this.generateSlug(data.name);
    }
    Object.assign(tag, data);
    return await this.tagsRepository.save(tag);
  }

  async remove(id: string, siteId: string): Promise<void> {
    const tag = await this.findOne(id, siteId);
    await this.tagsRepository.remove(tag);
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\u0600-\u06FFa-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
