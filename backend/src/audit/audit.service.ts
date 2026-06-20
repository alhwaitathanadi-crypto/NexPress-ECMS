import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepository: Repository<AuditLog>,
  ) {}

  async log(data: {
    action: string;
    entityType?: string;
    entityId?: string;
    details?: Record<string, unknown>;
    userId?: string;
    siteId?: string;
    role?: string;
    status?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<AuditLog> {
    const log = this.auditRepository.create(data);
    return this.auditRepository.save(log);
  }
 
  async findAll(
    limit = 50,
    page = 1,
    siteId?: string,
  ): Promise<{
    items: AuditLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const [items, total] = await this.auditRepository.findAndCount({
      where: siteId ? { siteId } : {},
      relations: ['user'],
      order: { createdAt: 'DESC' } as any,
      take: limit,
      skip: (page - 1) * limit,
    });
    return { items, total, page, limit };
  }
}
