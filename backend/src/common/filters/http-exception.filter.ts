import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse: any =
      exception instanceof HttpException
        ? exception.getResponse()
        : { message: 'Internal server error' };

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse && typeof exceptionResponse === 'object' ? exceptionResponse.message : null) || 'Error occurred';

    const code =
      (exceptionResponse && typeof exceptionResponse === 'object' && exceptionResponse.code)
        ? exceptionResponse.code
        : `ERR_${status}`;

    // Detailed console logging for debugging
    if (status >= 500) {
      this.logger.error(`[${status}] ${request.method} ${request.url}`);
      this.logger.error(exception instanceof Error ? exception.stack : exception);
    } else {
      this.logger.warn(`[${status}] ${request.method} ${request.url} - ${message}`);
    }

    const errorResponse: any = {
      success: false,
      message,
      code,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    if (process.env.NODE_ENV !== 'production' && exception instanceof Error) {
      errorResponse.stack = exception.stack;
    }

    response.status(status).json(errorResponse);
  }
}
