import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import { SupportService } from './support.service';
import { TicketStatus, TicketPriority } from './entities/ticket.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('support')
@Controller('support/tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new support ticket' })
  create(
    @Req() req: any,
    @Body()
    createDto: {
      subject: string;
      description: string;
      priority?: TicketPriority;
    },
  ) {
    const siteId = req.headers['x-site-id'] as string;
    return this.supportService.createTicket({
      ...createDto,
      userId: req.user.id,
      siteId,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Find all tickets (Admin sees all, User sees theirs)' })
  findAll(
    @Req() req: any,
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const siteId = req.headers['x-site-id'] as string;
    // Admins see all for site, users see only theirs
    const userId = req.user.role === UserRole.ADMIN || req.user.role === UserRole.CHIEF_EDITOR ? undefined : req.user.id;
    return this.supportService.findAll(
      { status, priority, userId, page, limit },
      siteId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find a specific ticket' })
  findOne(@Param('id') id: string, @Req() req: any) {
    const siteId = req.headers['x-site-id'] as string;
    return this.supportService.findOne(id, siteId);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @ApiOperation({ summary: 'Update ticket status (Admin/Editor)' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: TicketStatus,
    @Req() req: any,
  ) {
    const siteId = req.headers['x-site-id'] as string;
    return this.supportService.updateStatus(id, status, siteId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a ticket (Admin)' })
  remove(@Param('id') id: string, @Req() req: any) {
    const siteId = req.headers['x-site-id'] as string;
    return this.supportService.remove(id, siteId);
  }
}
