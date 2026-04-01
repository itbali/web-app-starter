import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Observable, catchError, throwError } from 'rxjs';
import { SentryService } from './sentry.service';

@Injectable()
export class SentryInterceptor implements NestInterceptor {
  private readonly logger = new Logger(SentryInterceptor.name);

  constructor(private readonly sentryService: SentryService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      catchError((error: unknown) => {
        // Only report non-HTTP exceptions or 5xx HTTP exceptions to Sentry
        if (error instanceof HttpException) {
          const status = error.getStatus();
          if (status >= 500) {
            this.reportToSentry(error, context);
          }
        } else if (error instanceof Error) {
          this.reportToSentry(error, context);
        } else {
          const wrappedError = new Error(String(error));
          this.reportToSentry(wrappedError, context);
        }

        return throwError(() => error);
      }),
    );
  }

  private reportToSentry(error: Error, context: ExecutionContext): void {
    const request = context.switchToHttp().getRequest<{ method?: string; url?: string }>();
    const eventId = this.sentryService.captureException(error, {
      handler: context.getHandler().name,
      controller: context.getClass().name,
      method: request?.method,
      url: request?.url,
    });

    if (eventId) {
      this.logger.debug(`Sentry event captured: ${eventId}`);
    }
  }
}
