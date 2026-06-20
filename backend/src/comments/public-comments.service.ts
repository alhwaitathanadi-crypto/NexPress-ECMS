import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PublicComment } from './entities/public-comment.entity';

@Injectable()
export class PublicCommentsService {
  constructor(
    @InjectRepository(PublicComment)
    private repo: Repository<PublicComment>,
  ) {}

  async create(data: {
    articleId: string;
    authorName: string;
    authorEmail: string;
    content: string;
    parentId?: string;
  }): Promise<PublicComment> {
    const comment = this.repo.create({ ...data, isApproved: false });
    return this.repo.save(comment);
  }

  async findByArticle(articleId: string): Promise<PublicComment[]> {
    return this.repo.find({
      where: { articleId, isApproved: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findPending(): Promise<PublicComment[]> {
    return this.repo.find({
      where: { isApproved: false },
      order: { createdAt: 'DESC' },
    });
  }

  async approve(id: string): Promise<PublicComment> {
    const comment = await this.repo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    comment.isApproved = true;
    return this.repo.save(comment);
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
