import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { createBetterAuth, type AppAuth } from './better-auth';
import { Request } from 'express';

@Injectable()
export class AuthService implements OnModuleInit {
  private auth!: AppAuth;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.auth = createBetterAuth(this.prisma);
  }

  getAuth(): AppAuth {
    return this.auth;
  }

  async handleRequest(req: Request): Promise<Response> {
    const url = new URL(req.originalUrl, `${req.protocol}://${req.get('host')}`);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        headers.set(key, Array.isArray(value) ? value.join(', ') : value);
      }
    }

    const init: RequestInit = {
      method: req.method,
      headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
      init.body = JSON.stringify(req.body);
    }

    const webRequest = new globalThis.Request(url.toString(), init);

    return this.auth.handler(webRequest);
  }
}
