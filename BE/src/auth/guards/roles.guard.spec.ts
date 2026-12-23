import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';
import { UserRole } from '../../entities/user.entity.js';

function makeContext(role?: string): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const makeGuard = (required?: UserRole[]) => {
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue(required) } as unknown as Reflector;
    return new RolesGuard(reflector);
  };

  it('cho qua khi route không yêu cầu vai trò', () => {
    expect(makeGuard(undefined).canActivate(makeContext('customer'))).toBe(true);
  });

  it('cho qua khi vai trò hợp lệ', () => {
    expect(makeGuard([UserRole.ADMIN]).canActivate(makeContext('admin'))).toBe(true);
  });

  it('ném 403 với message tiếng Việt khi vai trò không đủ quyền', () => {
    expect(() => makeGuard([UserRole.ADMIN]).canActivate(makeContext('staff'))).toThrow(ForbiddenException);
    expect(() => makeGuard([UserRole.ADMIN]).canActivate(makeContext('staff'))).toThrow(
      'Bạn không có quyền thực hiện thao tác này',
    );
  });

  it('ném 403 khi không có user trong request', () => {
    expect(() => makeGuard([UserRole.ADMIN]).canActivate(makeContext(undefined))).toThrow(ForbiddenException);
  });
});
