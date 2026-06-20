import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { CommentStatus } from './enums/comment-status.enum';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
  ) {}

  async create(
    articleId: string,
    authorId: string,
    content: string,
    siteId?: string,
  ): Promise<Comment> {
    try {
      const comment = this.commentRepository.create({
        articleId,
        authorId,
        content,
        siteId,
      });
      return await this.commentRepository.save(comment);
    } catch (error) {
      console.error('Error creating comment:', error);
      throw error;
    }
  }

  async findAll(options: { 
    siteId?: string; 
    status?: CommentStatus;
    page?: number;
    limit?: number;
  }): Promise<{ items: Comment[]; total: number }> {
    const { siteId, status, page = 1, limit = 10 } = options;
    const queryBuilder = this.commentRepository.createQueryBuilder('comment')
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.article', 'article')
      .orderBy('comment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (siteId) {
      queryBuilder.andWhere('comment.siteId = :siteId', { siteId });
    }

    if (status) {
      queryBuilder.andWhere('comment.status = :status', { status });
    }

    const [items, total] = await queryBuilder.getManyAndCount();
    return { items, total };
  }

  async updateStatus(id: string, status: CommentStatus): Promise<Comment> {
    const comment = await this.commentRepository.findOne({ where: { id } });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    comment.status = status;
    return await this.commentRepository.save(comment);
  }

  async findByArticle(articleId: string): Promise<Comment[]> {
    return await this.commentRepository.find({
      where: { articleId },
      order: { createdAt: 'DESC' },
      relations: ['author'], // Eager loaded in entity, but good to ensure
    });
  }

  async remove(id: string, user: User): Promise<void> {
    const comment = await this.commentRepository.findOne({ where: { id } });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Only the author or an Admin/Chief Editor can delete a comment
    const isAdminOrChief = ['ADMIN', 'CHIEF_EDITOR'].includes(
      user.role?.name || '',
    );
    if (!isAdminOrChief && comment.authorId !== user.id) {
      throw new UnauthorizedException('You can only delete your own comments');
    }

    await this.commentRepository.remove(comment);
  }
}
