import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
  });

  it('returns the health status', () => {
    const controller = app.get<AppController>(AppController);
    expect(controller.getHealth()).toEqual({ status: 'ok' });
  });
});
