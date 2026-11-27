import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
  };
  let jwtService: { signAsync: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    jwtService = {
      signAsync: vi.fn().mockResolvedValue('mock.jwt.token'),
    };
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as unknown as JwtService,
    );
  });

  it('registers a new user with hashed password and returns token', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: 1, ...data }),
    );

    const result = await service.register({
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(result.access_token).toBe('mock.jwt.token');
    expect(result.user).toEqual({
      id: 1,
      email: 'alice@example.com',
      role: Role.PATRON,
    });
    const createdData = prisma.user.create.mock.calls[0][0].data;
    expect(createdData.password).not.toBe('password123');
    expect(await bcrypt.compare('password123', createdData.password)).toBe(
      true,
    );
  });

  it('throws ConflictException if email already exists', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    await expect(
      service.register({
        email: 'alice@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in valid user and returns token', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'alice@example.com',
      password: hashedPassword,
      role: Role.LIBRARIAN,
    });

    const result = await service.login({
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(result.access_token).toBe('mock.jwt.token');
    expect(result.user).toEqual({
      id: 1,
      email: 'alice@example.com',
      role: Role.LIBRARIAN,
    });
  });

  it('throws UnauthorizedException on invalid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(
      service.login({
        email: 'nobody@example.com',
        password: 'wrong',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
