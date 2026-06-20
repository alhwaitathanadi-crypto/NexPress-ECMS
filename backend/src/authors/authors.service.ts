import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from './entities/author.entity';

@Injectable()
export class AuthorsService {
  constructor(
    @InjectRepository(Author)
    private authorsRepository: Repository<Author>,
  ) {}

  async findAll() {
    return this.authorsRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string) {
    const author = await this.authorsRepository.findOne({ where: { id } });
    if (!author) throw new NotFoundException('Author not found');
    return author;
  }

  async create(data: Partial<Author>) {
    const author = this.authorsRepository.create(data);
    return this.authorsRepository.save(author);
  }

  async update(id: string, data: Partial<Author>) {
    await this.authorsRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const author = await this.findOne(id);
    return this.authorsRepository.remove(author);
  }
}
