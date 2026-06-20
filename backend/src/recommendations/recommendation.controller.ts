import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  Param,
} from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { RecommendationService } from './recommendation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('recommendations')
@Controller('recommendations')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get('trending')
  @ApiOperation({ summary: 'Get trending articles' })
  @UseInterceptors(CacheInterceptor)
  getTrending(@Query('limit') limit?: number) {
    return this.recommendationService.getTrending(limit);
  }

  @Get('personalized')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get personalized recommendations (Auth Required)' })
  getPersonalized(@Req() req: any, @Query('limit') limit?: number) {
    return this.recommendationService.getPersonalized(req.user.id, limit);
  }

  @Get('similar/:id')
  @ApiOperation({ summary: 'Get similar articles by ID' })
  @UseInterceptors(CacheInterceptor)
  getSimilar(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.recommendationService.getSimilar(id, limit);
  }
}
