import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { List } from '../lists/entities/list.entity';

@Injectable()
export class FoldersService {
  constructor(
    @InjectRepository(Folder)
    private readonly foldersRepository: Repository<Folder>,
    @InjectRepository(List)
    private readonly listsRepository: Repository<List>,
  ) {}

  async create(createFolderDto: CreateFolderDto): Promise<Folder> {
    const folder = this.foldersRepository.create(createFolderDto);
    return this.foldersRepository.save(folder);
  }

  async findAll(spaceId?: string): Promise<Folder[]> {
    return this.foldersRepository.find({
      where: spaceId ? { spaceId } : {},
      relations: ['lists'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Folder> {
    const folder = await this.foldersRepository.findOne({
      where: { id },
      relations: ['lists'],
    });
    if (!folder) {
      throw new NotFoundException(`Folder with ID ${id} not found`);
    }
    return folder;
  }

  async update(id: string, updateFolderDto: UpdateFolderDto): Promise<Folder> {
    const folder = await this.findOne(id);
    this.foldersRepository.merge(folder, updateFolderDto);
    return this.foldersRepository.save(folder);
  }

  async remove(id: string): Promise<void> {
    const folder = await this.findOne(id);
    await this.foldersRepository.remove(folder);
  }

  async findLists(id: string): Promise<List[]> {
    await this.findOne(id);
    return this.listsRepository.find({
      where: { folderId: id },
    });
  }
}
