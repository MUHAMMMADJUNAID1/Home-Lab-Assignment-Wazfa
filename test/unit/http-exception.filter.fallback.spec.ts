import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../../src/common/http-exception.filter';

describe('HttpExceptionFilter fallback', () => {
  it('formats non-http exception into 500', () => {
    const filter = new HttpExceptionFilter();
    const exception = new Error('boom');
    const mockResponse: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const mockContext: any = { switchToHttp: () => ({ getResponse: () => mockResponse }), };
    filter.catch(exception as any, mockContext);
    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({ statusCode: 500, message: 'boom' });
  });
});
