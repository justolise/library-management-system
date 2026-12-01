import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = dto.bookIds?.length
      ? dto.bookIds
      : dto.bookId
        ? [dto.bookId]
        : [];

    if (ids.length === 0) {
      throw new BadRequestException(
        'Provide either bookId or a non-empty bookIds array',
      );
    }

    const uniqueIds = [...new Set(ids)];
    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueIds } },
    });

    if (books.length !== uniqueIds.length) {
      throw new NotFoundException('One or more requested books were not found');
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const created = await Promise.all(
      uniqueIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate,
          },
          include: {
            book: { select: { id: true, title: true, author: true, isbn: true } },
          },
        }),
      ),
    );

    return dto.bookIds ? created : created[0];
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, email: true, role: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest with ID ${id} not found`);
    }

    let returnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (
      dto.status === BorrowStatus.RETURNED ||
      dto.status === BorrowStatus.OVERDUE
    ) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      fineAmount = calculateFine(
        existing.dueDate,
        returnDate,
        dto.ratePerDay ?? 1,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        returnDate,
        fineAmount,
      },
      include: {
        user: { select: { id: true, email: true, role: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
    });
  }
}
