import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Session 3 (Custom Decorators): param decorator that pulls the authenticated
 * user (attached to the request by the JwtStrategy) straight into a handler
 * argument.
 *
 * Usage: myRoute(@CurrentUser() user) {}       -> whole user object
 *        myRoute(@CurrentUser('id') id) {}      -> single field
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
