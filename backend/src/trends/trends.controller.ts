import { Controller, Get, Query, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TrendsService } from './trends.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Trend } from './entities/trend.entity';

@ApiTags('trends')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('trends')
export class TrendsController {
  constructor(private readonly trendsService: TrendsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all trending topics' })
  @ApiResponse({
    status: 200,
    description: 'Return trending topics with suggestions.',
    type: [Trend],
  })
  findAll(
    @Query('country') country?: string,
    @Query('source') source?: string,
  ) {
    return this.trendsService.findAll(country, source);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Manually trigger trends refresh' })
  @ApiResponse({ status: 201, description: 'Trends refresh triggered.' })
  refresh(@Query('country') country?: string) {
    return this.trendsService.refreshTrends(country);
  }
}
