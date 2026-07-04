import { SetMetadata } from '@nestjs/common';
import { Role } from '../enums/role.enum';

/**
 * Session 3 (Custom Decorators): attaches the required roles to a route
 * handler. Read back by the RolesGuard.
 *
 * Usage: @Roles(Role.Admin)
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
