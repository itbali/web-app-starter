import { All, Controller, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { SkipRateLimit } from '../../common/decorators/skip-throttle.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Forward all /api/auth/* requests to Better Auth handler.
   * Better Auth handles sign-up, sign-in, sign-out, session, etc.
   */
  @All('*path')
  @SkipRateLimit()
  @ApiOperation({
    summary: 'Better Auth catch-all handler',
    description:
      'Forwards all auth requests to Better Auth. Handles sign-up, sign-in, sign-out, OAuth callbacks, session management, etc.',
  })
  @ApiExcludeEndpoint()
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    const webResponse = await this.authService.handleRequest(req);

    // Copy response headers
    webResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    res.status(webResponse.status);

    const body = await webResponse.text();
    if (body) {
      res.send(body);
    } else {
      res.end();
    }
  }
}
