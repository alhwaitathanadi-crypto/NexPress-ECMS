import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Space } from './entities/space.entity';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { User } from '../users/entities/user.entity';
import { Folder } from '../folders/entities/folder.entity';

@Injectable()
export class SpacesService {
  constructor(
    @InjectRepository(Space)
    private readonly spacesRepository: Repository<Space>,
    @InjectRepository(Folder)
    private readonly foldersRepository: Repository<Folder>,
  ) {}

  async findAll(): Promise<Space[]> {
    return this.spacesRepository.find({
      relations: ['createdBy', 'folders', 'folders.lists'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Space> {
    const space = await this.spacesRepository.findOne({
      where: { id },
      relations: ['createdBy', 'folders', 'folders.lists'],
    });
    if (!space) {
      throw new NotFoundException(`Space with ID ${id} not found`);
    }
    return space;
  }

  async create(createSpaceDto: CreateSpaceDto, user: User): Promise<Space> {
    const space = this.spacesRepository.create({
      ...createSpaceDto,
      createdBy: user,
      createdById: user.id,
    });
    return this.spacesRepository.save(space);
  }

  async update(id: string, updateSpaceDto: UpdateSpaceDto): Promise<Space> {
    const space = await this.findOne(id);
    this.spacesRepository.merge(space, updateSpaceDto);
    return this.spacesRepository.save(space);
  }

  async remove(id: string): Promise<void> {
    const space = await this.findOne(id);
    await this.spacesRepository.remove(space);
  }

  async findFolders(id: string): Promise<Folder[]> {
    await this.findOne(id); // Ensure space exists
    return this.foldersRepository.find({
      where: { spaceId: id },
    });
  }
}
