import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  RawBodyRequest,
  Headers,
  UnauthorizedException,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import * as express from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PlanType } from './entities/subscription.entity';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  async createCheckout(
    @Req() req: any,
    @Body('planType') planType: PlanType,
    @Body('siteId') siteId: string,
  ) {
    return this.subscriptionsService.createCheckoutSession(
      req.user.id,
      siteId,
      planType,
    );
  }

  @Post('webhook')
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: any,
  ) {
    if (!signature) throw new UnauthorizedException('Missing stripe-signature');
    await this.subscriptionsService.handleWebhook(signature, req.rawBody);
    return { received: true };
  }

  @Post('webhook/:siteId')
  async handleWebhookWithSite(
    @Headers('stripe-signature') signature: string,
    @Req() req: any,
    @Param('siteId') siteId: string,
  ) {
    await this.subscriptionsService.handleWebhook(signature, req.rawBody);
    return { received: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('status')
  async getStatus(@Req() req: any, @Query('siteId') siteId: string) {
    return this.subscriptionsService.getSubscriptionStatus(req.user.id, siteId);
  }
}
