import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../../src/common/http-exception.filter';

describe('HttpExceptionFilter', () => {
  it('formats error response for HttpException', () => {
    const filter = new HttpExceptionFilter();
    const exception = new HttpException('boom', HttpStatus.BAD_REQUEST);
    const mockResponse: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const mockContext: any = {
      switchToHttp: () => ({ getResponse: () => mockResponse }),
    };
    filter.catch(exception, mockContext);
    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({ statusCode: HttpStatus.BAD_REQUEST, message: 'boom' });
  });
});
