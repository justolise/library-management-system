import { ConflictException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: {
    space: {
      findUnique: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    booking: {
      findFirst: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prisma = {
      space: { findUnique: vi.fn(), findMany: vi.fn() },
      booking: { findFirst: vi.fn(), create: vi.fn() },
    };
    service = new BookingsService(prisma as unknown as PrismaService);
  });

  it('throws ConflictException when an overlapping confirmed booking exists', async () => {
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Pod A' });
    prisma.booking.findFirst.mockResolvedValue({
      id: 99,
      status: BookingStatus.CONFIRMED,
    });

    await expect(
      service.create(1, {
        spaceId: 1,
        date: '2026-12-10',
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('creates a booking when no conflict exists', async () => {
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Pod A' });
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({
      id: 1,
      userId: 1,
      spaceId: 1,
      startTime: '10:00',
      endTime: '12:00',
      status: BookingStatus.CONFIRMED,
    });

    const result = await service.create(1, {
      spaceId: 1,
      date: '2026-12-10',
      startTime: '10:00',
      endTime: '12:00',
    });

    expect(result.status).toBe(BookingStatus.CONFIRMED);
    expect(prisma.booking.findFirst).toHaveBeenCalled();
  });
});
