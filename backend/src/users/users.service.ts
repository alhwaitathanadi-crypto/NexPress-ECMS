import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial, FindOptionsWhere } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { PERMISSIONS } from './constants/permissions.constant';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { AuditService } from '../audit/audit.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionsRepository: Repository<Permission>,
    private auditService: AuditService,
  ) {}

  // Roles Management
  async findAllRoles(): Promise<Role[]> {
    return this.rolesRepository.find({ relations: ['permissions'] });
  }

  async findRoleById(id: string): Promise<Role> {
    const role = await this.rolesRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`);
    return role;
  }

  async createRole(data: {
    name: string;
    description?: string;
    permissionIds: string[];
  }): Promise<Role> {
    const permissions = await this.permissionsRepository.findByIds(
      data.permissionIds,
    );
    const role = this.rolesRepository.create({
      name: data.name,
      description: data.description,
      permissions,
    });
    return this.rolesRepository.save(role);
  }

  async updateRole(
    id: string,
    data: { name?: string; description?: string; permissionIds?: string[] },
  ): Promise<Role> {
    const role = await this.findRoleById(id);
    if (data.name) role.name = data.name;
    if (data.description !== undefined) role.description = data.description;
    if (data.permissionIds) {
      role.permissions = await this.permissionsRepository.findByIds(
        data.permissionIds,
      );
    }
    return this.rolesRepository.save(role);
  }

  async removeRole(id: string): Promise<void> {
    const role = await this.findRoleById(id);
    await this.rolesRepository.remove(role);
  }

  // Permissions
  async findAllPermissions(): Promise<Permission[]> {
    return this.permissionsRepository.find();
  }

  getPermissionConstants() {
    return PERMISSIONS;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['role', 'role.permissions'],
    });
  }

  async findById(id: string, siteId?: string): Promise<User | null> {
    try {
      return await this.usersRepository.findOne({
        where: { id, ...(siteId ? { siteId } : {}) },
        relations: ['role', 'role.permissions'],
      });
    } catch (error) {
      console.error(`[UsersService] Error finding user ${id}:`, error.message);
      return null;
    }
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    roleId?: string;
    siteId?: string;
  }) {
    const { page = 1, limit = 20, roleId, siteId } = query;

    const [items, total] = await this.usersRepository.findAndCount({
      where: {
        ...(roleId ? { roleId } : {}),
        ...(siteId ? { siteId } : {}),
      } as FindOptionsWhere<User>,
      relations: ['role'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items: items.map((u) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash: _hash, ...user } = u;
        return user;
      }),
      total,
      page,
      limit,
    };
  }

  async create(
    createUserDto: CreateUserDto,
  ): Promise<Omit<User, 'passwordHash'>> {
    const existingUser = await this.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const { password, roleId, ...userData } = createUserDto;
    const passwordHash = await bcrypt.hash(password, 10);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { role: __, ...cleanData } = userData;
    const newUser = this.usersRepository.create({
      ...cleanData,
      passwordHash,
      roleId: roleId,
    } as DeepPartial<User>);

    const savedUser = (await this.usersRepository.save(
      newUser,
    )) as unknown as User;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _p, ...user } = savedUser;
    return user;
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.findByEmail(updateUserDto.email);
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, roleId, role: _, ...userData } = updateUserDto;

    if (password) {
      user.passwordHash = await bcrypt.hash(password, 10);
    }

    if (roleId) {
      const oldRole = user.role?.name;
      user.roleId = roleId;
      // Note: We'd need to fetch the role name for the log, or just log the ID
      this.auditService.log({
        action: 'USER_ROLE_CHANGE',
        userId: id,
        status: 'SUCCESS',
        details: { oldRole, newRoleId: roleId },
      }).catch(() => {});
    }

    Object.assign(user, userData);
    const updatedUser = (await this.usersRepository.save(
      user,
    )) as unknown as User;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _p, ...result } = updatedUser;
    return result;
  }

  async search(query: string, siteId?: string): Promise<User[]> {
    const qb = this.usersRepository.createQueryBuilder('user');

    if (siteId) {
      qb.where('user.siteId = :siteId', { siteId });
    }

    qb.andWhere('(user.fullName LIKE :query OR user.email LIKE :query)', {
      query: `%${query}%`,
    });

    qb.take(10);
    return qb.getMany();
  }

  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    await this.usersRepository.remove(user);
  }

  async findEditorsBySite(siteId: string): Promise<User[]> {
    return this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .where('user.siteId = :siteId', { siteId })
      .andWhere('role.name IN (:...roles)', {
        roles: ['ADMIN', 'EDITOR', 'CHIEF_EDITOR'],
      })
      .getMany();
  }
}
