import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const SiteId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request['siteId'];
  },
);
