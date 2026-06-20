import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { MediaFolder } from './entities/media-folder.entity';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import { TransformDto } from './dto/transform.dto';

@Injectable()
export class MediaService {
  private readonly STORAGE_LIMIT = 500 * 1024 * 1024; // 500MB default limit

  constructor(
    @InjectRepository(Asset)
    private assetsRepository: Repository<Asset>,
    @InjectRepository(MediaFolder)
    private foldersRepository: Repository<MediaFolder>,
  ) {}

  async createFolder(
    name: string,
    siteId: string,
    parentId?: string,
  ): Promise<MediaFolder> {
    const folder = this.foldersRepository.create({ name, siteId, parentId });
    return this.foldersRepository.save(folder);
  }

  async getFolders(siteId?: string): Promise<MediaFolder[]> {
    return this.foldersRepository.find({
      where: siteId ? { siteId } : {},
      relations: ['children'],
    });
  }

  async getAssetByUrl(url: string, siteId?: string): Promise<Asset> {
    const asset = await this.assetsRepository.findOne({
      where: siteId ? { url, siteId } : { url },
    });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async getStorageUsage(siteId?: string): Promise<number> {
    const query = this.assetsRepository.createQueryBuilder('asset');
    if (siteId) {
      query.where('asset.siteId = :siteId', { siteId });
    }
    const result = await query.select('SUM(asset.size)', 'total').getRawOne();
    return parseInt(result?.total || '0', 10);
  }

  async createAsset(
    file: Express.Multer.File,
    userId: string,
    siteId: string,
    folderId?: string,
    tags?: string[],
  ): Promise<Asset> {
    const usage = await this.getStorageUsage(siteId);
    if (usage + file.size > this.STORAGE_LIMIT) {
      throw new BadRequestException('Storage limit reached (500MB)');
    }

    const asset = this.assetsRepository.create({
      filename: file.filename,
      url: `/uploads/${file.filename}`,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: userId,
      siteId,
      folderId,
      tags,
    });
    return this.assetsRepository.save(asset);
  }

  async getAllAssets(siteId?: string, folderId?: string): Promise<Asset[]> {
    const query = this.assetsRepository.createQueryBuilder('asset');

    if (siteId) {
      query.where('asset.siteId = :siteId', { siteId });
    }

    if (folderId) {
      query.andWhere('asset.folderId = :folderId', { folderId });
    }

    return query
      .orderBy('asset.created_at', 'DESC')
      .leftJoinAndSelect('asset.uploader', 'uploader')
      .getMany();
  }

  async updateAsset(
    id: string,
    siteId: string,
    altText: string,
  ): Promise<Asset> {
    const asset = await this.assetsRepository.findOne({
      where: { id, siteId },
    });

    if (!asset) throw new NotFoundException('Asset not found or access denied');

    asset.altText = altText;
    return this.assetsRepository.save(asset);
  }

  async deleteAsset(id: string, siteId: string): Promise<void> {
    const asset = await this.assetsRepository.findOne({
      where: { id, siteId },
    });

    if (!asset) throw new NotFoundException('Asset not found or access denied');

    const filePath = path.join(process.cwd(), 'uploads', asset.filename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Failed to delete file from disk', err);
      }
    }

    await this.assetsRepository.remove(asset);
  }

  async transformImage(
    id: string,
    options: TransformDto,
    siteId: string,
    userId: string,
  ): Promise<Asset> {
    const asset = await this.assetsRepository.findOne({ where: { id } });
    if (!asset) throw new NotFoundException('Asset not found');

    if (asset.siteId !== siteId) {
      throw new ForbiddenException(
        'You do not have permission to transform this asset',
      );
    }

    const inputPath = path.join(process.cwd(), 'uploads', asset.filename);
    if (!fs.existsSync(inputPath)) {
      throw new NotFoundException('Original file not found on disk');
    }

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const newFilename = `transformed-${uniqueSuffix}.webp`;
    const outputPath = path.join(process.cwd(), 'uploads', newFilename);

    try {
      let pipeline = sharp(inputPath);

      if (options.crop) {
        pipeline = pipeline.extract({
          left: Math.round(options.crop.x),
          top: Math.round(options.crop.y),
          width: Math.round(options.crop.width),
          height: Math.round(options.crop.height),
        });
      }

      if (options.rotate) {
        pipeline = pipeline.rotate(options.rotate);
      }

      if (options.bw) {
        pipeline = pipeline.grayscale();
      }

      const buffer = await pipeline
        .webp({ quality: options.quality || 80 })
        .toBuffer();

      const usage = await this.getStorageUsage(siteId);
      if (usage + buffer.length > this.STORAGE_LIMIT) {
        throw new BadRequestException(
          'Storage limit reached. Cannot save edited version.',
        );
      }

      await fs.promises.writeFile(outputPath, buffer);

      const newAsset = this.assetsRepository.create({
        filename: newFilename,
        url: `/uploads/${newFilename}`,
        mimeType: 'image/webp',
        size: buffer.length,
        uploadedBy: userId,
        siteId: siteId,
        originalAssetId: asset.id,
        altText: asset.altText ? `Edited: ${asset.altText}` : 'Edited image',
      });

      return this.assetsRepository.save(newAsset);
    } catch (error) {
      throw new BadRequestException(
        `Image processing failed: ${error.message}`,
      );
    }
  }
}
