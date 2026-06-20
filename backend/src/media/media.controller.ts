import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Bind,
  Req,
  Get,
  Delete,
  Param,
  Body,
  Patch,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MediaService } from './media.service';
import { TransformDto } from './dto/transform.dto';
import { SiteId } from '../sites/decorators/site-id.decorator';

@ApiTags('media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload an image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        folderId: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
          return callback(new Error('Only image files are allowed!'), false);
        }
        callback(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
    @SiteId() siteId: string,
    @Body('folderId') folderId?: string,
    @Body('tags') tags?: string[],
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.createAsset(
      file,
      req.user.id,
      siteId,
      folderId,
      tags,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all assets' })
  async findAll(
    @SiteId() siteId: string,
    @Query('folderId') folderId?: string,
  ) {
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.getAllAssets(siteId, folderId);
  }

  @Get('lookup')
  @ApiOperation({ summary: 'Lookup asset by URL' })
  async lookupByUrl(@Query('url') url: string, @SiteId() siteId: string) {
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.getAssetByUrl(url, siteId);
  }

  @Post('folders')
  @ApiOperation({ summary: 'Create a new media folder' })
  async createFolder(
    @Body() body: { name: string; parentId?: string },
    @SiteId() siteId: string,
  ) {
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.createFolder(body.name, siteId, body.parentId);
  }

  @Get('folders')
  @ApiOperation({ summary: 'Get all media folders' })
  async getFolders(@SiteId() siteId: string) {
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.getFolders(siteId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update asset alt text' })
  async updateAsset(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @Body('altText') altText: string,
  ) {
    return this.mediaService.updateAsset(id, siteId, altText);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a media asset' })
  async deleteAsset(@Param('id') id: string, @SiteId() siteId: string) {
    await this.mediaService.deleteAsset(id, siteId);
    return { message: 'Asset deleted successfully' };
  }

  @Post(':id/transform')
  @ApiOperation({
    summary: 'Transform an existing image (crop, rotate, filters)',
  })
  async transformImage(
    @Param('id') id: string,
    @Body() transformDto: TransformDto,
    @Req() req: any,
    @SiteId() siteId: string,
  ) {
    if (!siteId) throw new BadRequestException('Site context is missing');
    return this.mediaService.transformImage(
      id,
      transformDto,
      siteId,
      req.user.id,
    );
  }
}
