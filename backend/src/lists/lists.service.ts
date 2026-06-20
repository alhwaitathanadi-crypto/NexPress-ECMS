import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { List } from './entities/list.entity';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { Task } from '../tasks/entities/task.entity';

@Injectable()
export class ListsService {
  constructor(
    @InjectRepository(List)
    private readonly listsRepository: Repository<List>,
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
  ) {}

  async create(createListDto: CreateListDto): Promise<List> {
    const list = this.listsRepository.create(createListDto);
    return this.listsRepository.save(list);
  }

  async findAll(folderId?: string): Promise<List[]> {
    return this.listsRepository.find({
      where: folderId ? { folderId } : {},
      relations: ['tasks'],
      order: { position: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<List> {
    const list = await this.listsRepository.findOne({
      where: { id },
      relations: ['tasks'],
    });
    if (!list) {
      throw new NotFoundException(`List with ID ${id} not found`);
    }
    return list;
  }

  async update(id: string, updateListDto: UpdateListDto): Promise<List> {
    const list = await this.findOne(id);
    this.listsRepository.merge(list, updateListDto);
    return this.listsRepository.save(list);
  }

  async remove(id: string): Promise<void> {
    const list = await this.findOne(id);
    await this.listsRepository.remove(list);
  }

  async findTasks(id: string): Promise<Task[]> {
    await this.findOne(id);
    return this.tasksRepository.find({
      where: { listId: id },
      relations: ['assignee', 'reporter'],
      order: { position: 'ASC' },
    });
  }
}
