import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthorsService } from './authors.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Author } from './entities/author.entity';

@Controller('authors')
@UseGuards(JwtAuthGuard)
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Get()
  async findAll() {
    return this.authorsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.authorsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<Author>) {
    return this.authorsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: Partial<Author>) {
    return this.authorsService.update(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.authorsService.remove(id);
  }
}
