import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class VersionLockGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    // Placeholder: in a real implementation, verify row-version in request against DB state
    return true;
  }
}
