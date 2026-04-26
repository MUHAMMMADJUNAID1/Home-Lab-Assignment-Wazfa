import { HcmAdapter } from '../../src/hcm/hcm.adapter';

// ---------------------------------------------------------------------------
// Mock node-fetch so no real HTTP calls are made in unit tests
// ---------------------------------------------------------------------------
jest.mock('node-fetch', () => jest.fn());
import fetch from 'node-fetch';
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

/** Helper: build a minimal fetch Response-like object */
function makeFetchResponse(body: object, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as any;
}

beforeEach(() => {
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// getBalance
// ---------------------------------------------------------------------------
describe('HcmAdapter.getBalance', () => {
  it('returns parsed JSON on a successful HCM response', async () => {
    const payload = { balance: 15, reserved: 0 };
    mockFetch.mockResolvedValue(makeFetchResponse(payload));

    const adapter = new HcmAdapter();
    const result = await adapter.getBalance('e1', 'l1');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/hcm/balances/e1/l1'),
    );
    expect(result).toEqual(payload);
  });

  it('throws "HCM error" when response status is not ok', async () => {
    mockFetch.mockResolvedValue(makeFetchResponse({}, 500));

    const adapter = new HcmAdapter();
    await expect(adapter.getBalance('e1', 'l1')).rejects.toThrow('HCM error');
  });

  it('throws "Silent HCM error" when silentError flag is set', async () => {
    const adapter = new HcmAdapter();
    adapter.setSilentError(true);

    await expect(adapter.getBalance('e1', 'l1')).rejects.toThrow('Silent HCM error');
    // fetch should NOT have been called at all
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('re-enables normal calls after setSilentError(false)', async () => {
    mockFetch.mockResolvedValue(makeFetchResponse({ balance: 5 }));

    const adapter = new HcmAdapter();
    adapter.setSilentError(true);
    adapter.setSilentError(false);

    await expect(adapter.getBalance('e1', 'l1')).resolves.toMatchObject({ balance: 5 });
  });
});

// ---------------------------------------------------------------------------
// deduct
// ---------------------------------------------------------------------------
describe('HcmAdapter.deduct', () => {
  it('posts the correct payload and returns parsed JSON on success', async () => {
    const payload = { refId: 'HCM-REF-42', ok: true };
    mockFetch.mockResolvedValue(makeFetchResponse(payload));

    const adapter = new HcmAdapter();
    const result = await adapter.deduct('e1', 'l1', 3, 'idempotency-key-xyz');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/hcm/balances/deduct'),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: 'e1',
          location_id: 'l1',
          amount: 3,
          idempotency_key: 'idempotency-key-xyz',
        }),
      }),
    );
    expect(result).toEqual(payload);
  });

  it('throws "HCM deduct failed" when response is not ok', async () => {
    mockFetch.mockResolvedValue(makeFetchResponse({}, 422));

    const adapter = new HcmAdapter();
    await expect(adapter.deduct('e1', 'l1', 3, 'key')).rejects.toThrow('HCM deduct failed');
  });

  it('throws "Silent HCM error" when silentError flag is set', async () => {
    const adapter = new HcmAdapter();
    adapter.setSilentError(true);

    await expect(adapter.deduct('e1', 'l1', 3, 'key')).rejects.toThrow('Silent HCM error');
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('propagates network-level errors (fetch rejects)', async () => {
    mockFetch.mockRejectedValue(new Error('ECONNREFUSED'));

    const adapter = new HcmAdapter();
    await expect(adapter.deduct('e1', 'l1', 3, 'key')).rejects.toThrow('ECONNREFUSED');
  });

  it('uses HCM_BASE_URL env variable when provided', async () => {
    const originalUrl = process.env.HCM_BASE_URL;
    process.env.HCM_BASE_URL = 'http://mock-hcm:9000';
    mockFetch.mockResolvedValue(makeFetchResponse({ refId: 'ref-1' }));

    const adapter = new HcmAdapter();
    await adapter.deduct('e1', 'l1', 1, 'k');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('http://mock-hcm:9000'),
      expect.any(Object),
    );

    process.env.HCM_BASE_URL = originalUrl;
  });
});
