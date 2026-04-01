import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

interface ThrottlerTrackerRequest {
  ip?: string;
  user?: { id?: string };
}

/**
 * Custom ThrottlerGuard that uses IP + user ID (if authenticated) as the tracker key.
 * This provides per-user rate limiting for authenticated requests
 * and per-IP rate limiting for anonymous requests.
 */
@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected override async getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as unknown as ThrottlerTrackerRequest;
    const ip = request.ip ?? 'unknown';
    const userId = request.user?.id;

    return userId ? `${ip}-${userId}` : ip;
  }

  protected override getRequestResponse(context: ExecutionContext): {
    req: Record<string, unknown>;
    res: Record<string, unknown>;
  } {
    const ctx = context.switchToHttp();
    return {
      req: ctx.getRequest<Record<string, unknown>>(),
      res: ctx.getResponse<Record<string, unknown>>(),
    };
  }
}
