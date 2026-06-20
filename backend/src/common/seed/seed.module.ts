import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../users/entities/role.entity';
import { Permission } from '../../users/entities/permission.entity';
import { Site } from '../../sites/entities/site.entity';
import { Space } from '../../spaces/entities/space.entity';
import { Folder } from '../../folders/entities/folder.entity';
import { List } from '../../lists/entities/list.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Permission, Site, Space, Folder, List])],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
