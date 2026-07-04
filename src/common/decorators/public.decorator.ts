import { SetMetadata } from '@nestjs/common';

/**
 * Session 3 (Custom Decorators): marks a route as public so the global
 * JwtAuthGuard skips authentication for it (e.g. login / register).
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
