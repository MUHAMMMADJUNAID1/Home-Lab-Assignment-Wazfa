import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class IdempotencyGuard implements CanActivate {
  private seen = new Set<string>();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const key = req.headers['idempotency-key'];
    if (!key) return true; // Not enforcing if not provided
    if (this.seen.has(key)) {
      return false;
    }
    this.seen.add(key);
    return true;
  }
}
