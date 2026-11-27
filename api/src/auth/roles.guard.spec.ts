import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  let reflector: Reflector;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  const createMockContext = (role?: Role): ExecutionContext =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: role ? { role } : undefined }),
      }),
    }) as unknown as ExecutionContext;

  it('allows access when no roles are required', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(createMockContext(Role.PATRON))).toBe(true);
  });

  it('allows access when user has required role', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(createMockContext(Role.LIBRARIAN))).toBe(true);
  });

  it('denies access when user lacks required role', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(createMockContext(Role.PATRON))).toBe(false);
  });

  it('denies access when user is missing from request', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(createMockContext(undefined))).toBe(false);
  });
});
