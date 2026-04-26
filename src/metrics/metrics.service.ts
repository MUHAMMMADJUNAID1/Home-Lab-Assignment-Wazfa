import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsService {
  reconciliationsCompleted = 0;
  reconciledItems = 0;
  failedReconciliations = 0;

  incCompleted(n: number = 1) {
    this.reconciliationsCompleted += n;
  }

  incReconciled(n: number = 1) {
    this.reconciledItems += n;
  }

  incFailures(n: number = 1) {
    this.failedReconciliations += n;
  }

  toJSON() {
    return {
      reconciliationsCompleted: this.reconciliationsCompleted,
      reconciledItems: this.reconciledItems,
      failedReconciliations: this.failedReconciliations,
    };
  }
}
