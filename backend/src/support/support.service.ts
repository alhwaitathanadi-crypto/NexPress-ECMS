import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus, TicketPriority } from './entities/ticket.entity';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
  ) {}

  async createTicket(data: {
    subject: string;
    description: string;
    priority?: TicketPriority;
    userId: string;
    siteId?: string;
  }): Promise<Ticket> {
    const ticket = this.ticketsRepository.create({
      subject: data.subject,
      description: data.description,
      priority: data.priority || TicketPriority.MEDIUM,
      userId: data.userId,
      siteId: data.siteId,
    });
    return this.ticketsRepository.save(ticket);
  }

  async findAll(
    query: {
      status?: TicketStatus;
      priority?: TicketPriority;
      userId?: string;
      page?: number;
      limit?: number;
    },
    siteId?: string,
  ): Promise<{ items: Ticket[]; total: number }> {
    const { status, priority, userId, page = 1, limit = 20 } = query;
    const qb = this.ticketsRepository.createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.user', 'user')
      .orderBy('ticket.createdAt', 'DESC');

    if (siteId) {
      qb.andWhere('ticket.siteId = :siteId', { siteId });
    }

    if (status) {
      qb.andWhere('ticket.status = :status', { status });
    }

    if (priority) {
      qb.andWhere('ticket.priority = :priority', { priority });
    }
    
    if (userId) {
      qb.andWhere('ticket.userId = :userId', { userId });
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total };
  }

  async findOne(id: string, siteId?: string): Promise<Ticket> {
    const where: any = { id };
    if (siteId) where.siteId = siteId;

    const ticket = await this.ticketsRepository.findOne({
      where,
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }

    return ticket;
  }

  async updateStatus(id: string, status: TicketStatus, siteId?: string): Promise<Ticket> {
    const ticket = await this.findOne(id, siteId);
    ticket.status = status;
    return this.ticketsRepository.save(ticket);
  }

  async remove(id: string, siteId?: string): Promise<void> {
    const ticket = await this.findOne(id, siteId);
    await this.ticketsRepository.remove(ticket);
  }
}
