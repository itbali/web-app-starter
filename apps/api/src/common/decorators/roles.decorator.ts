import { SetMetadata } from '@nestjs/common';

export type UserRole = 'user' | 'admin';

export const ROLES_KEY = 'roles';

/**
 * Decorator to restrict route access to specific user roles.
 * Use with RolesGuard.
 *
 * @example
 * @Roles('admin')
 * @Get('admin-only')
 * adminOnly() { ... }
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
