import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Order } from '../orders/order.entity';
import { Driver } from './driver.entity';
import { DriversService } from './drivers.service';

describe('DriversService', () => {
  const update = jest.fn();
  const service = new DriversService(
    { update } as unknown as Repository<Driver>,
    {} as Repository<Order>,
  );

  beforeEach(() => update.mockReset());

  it('stores the location only for the driver who sends it', async () => {
    update.mockResolvedValue({ affected: 1 });
    await service.updateLocation('user-1', { lat: -34.6, lng: -58.4 });
    expect(update).toHaveBeenCalledWith(
      { userId: 'user-1' },
      {
        lastLocation: { type: 'Point', coordinates: [-58.4, -34.6] },
        lastSeenAt: expect.any(Date),
      },
    );
  });

  it('rejects users without a driver profile', async () => {
    update.mockResolvedValue({ affected: 0 });
    await expect(
      service.updateLocation('user-2', { lat: 0, lng: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
