import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns a healthy status inside the response envelope', () => {
    const response = appController.getHealth({ headers: {}, url: '/health' } as never);

    expect(response.success).toBe(true);
    expect(response.data).toEqual({ status: 'ok' });
    expect(response.path).toBe('/health');
  });
});
