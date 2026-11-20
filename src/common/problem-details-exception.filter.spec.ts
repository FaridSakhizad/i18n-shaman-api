import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { ProblemDetailsExceptionFilter } from './problem-details-exception.filter';

const createHost = () => {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const request = { headers: {}, url: '/test', method: 'POST' };
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => request,
    }),
  } as unknown as ArgumentsHost;

  return { host, response };
};

describe('ProblemDetailsExceptionFilter', () => {
  const filter = new ProblemDetailsExceptionFilter();

  it('keeps the status of HTTP exceptions', () => {
    const { host, response } = createHost();

    filter.catch(new BadRequestException('Invalid input'), host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ status: 400, detail: 'Invalid input' }));
  });

  it('maps MongoDB duplicate key errors to 409 Conflict', () => {
    const { host, response } = createHost();

    filter.catch(Object.assign(new Error('E11000 duplicate key error'), { code: 11000 }), host);

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ status: 409, title: 'Conflict' }));
  });

  it('turns unknown errors into 500', () => {
    const { host, response } = createHost();

    filter.catch(new Error('boom'), host);

    expect(response.status).toHaveBeenCalledWith(500);
  });
});
