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
} from '@nestjs/common';
import { FoldersService } from './folders.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Folders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new folder' })
  create(@Body() createFolderDto: CreateFolderDto) {
    return this.foldersService.create(createFolderDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all folders' })
  findAll(@Query('spaceId') spaceId?: string) {
    return this.foldersService.findAll(spaceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get folder details' })
  findOne(@Param('id') id: string) {
    return this.foldersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a folder' })
  update(@Param('id') id: string, @Body() updateFolderDto: UpdateFolderDto) {
    return this.foldersService.update(id, updateFolderDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a folder' })
  remove(@Param('id') id: string) {
    return this.foldersService.remove(id);
  }

  @Get(':id/lists')
  @ApiOperation({ summary: 'List lists in a folder' })
  findLists(@Param('id') id: string) {
    return this.foldersService.findLists(id);
  }
}
