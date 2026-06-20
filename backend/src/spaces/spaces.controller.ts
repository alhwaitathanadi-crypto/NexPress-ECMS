import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SpacesService } from './spaces.service';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Spaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('spaces')
export class SpacesController {
  constructor(private readonly spacesService: SpacesService) {}

  @Get()
  @ApiOperation({ summary: 'List all spaces' })
  findAll() {
    return this.spacesService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new space' })
  create(@Body() createSpaceDto: CreateSpaceDto, @GetUser() user: User) {
    return this.spacesService.create(createSpaceDto, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get space details' })
  findOne(@Param('id') id: string) {
    return this.spacesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a space' })
  update(@Param('id') id: string, @Body() updateSpaceDto: UpdateSpaceDto) {
    return this.spacesService.update(id, updateSpaceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a space' })
  remove(@Param('id') id: string) {
    return this.spacesService.remove(id);
  }

  @Get(':id/folders')
  @ApiOperation({ summary: 'List folders in a space' })
  findFolders(@Param('id') id: string) {
    return this.spacesService.findFolders(id);
  }
}
