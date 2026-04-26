import fetch from 'node-fetch';

export class HcmAdapter {
  private silentError = false;

  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.HCM_BASE_URL || 'http://localhost:3001';
  }

  setSilentError(flag: boolean) {
    this.silentError = flag;
  }

  async getBalance(employeeId: string, locationId: string) {
    if (this.silentError) {
      throw new Error('Silent HCM error');
    }
    const res = await fetch(`${this.baseUrl}/hcm/balances/${employeeId}/${locationId}`);
    if (!res.ok) throw new Error('HCM error');
    return res.json();
  }

  async deduct(_employeeId: string, _locationId: string, _amount: number, _idempotencyKey: string) {
    if (this.silentError) {
      throw new Error('Silent HCM error');
    }
    const res = await fetch(`${this.baseUrl}/hcm/balances/deduct`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employee_id: _employeeId,
        location_id: _locationId,
        amount: _amount,
        idempotency_key: _idempotencyKey,
      }),
    });
    if (!res.ok) throw new Error('HCM deduct failed');
    return res.json();
  }
}
