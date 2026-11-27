import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  private toSlug(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async create(createGenreDto: CreateGenreDto) {
    const slug = createGenreDto.slug
      ? this.toSlug(createGenreDto.slug)
      : this.toSlug(createGenreDto.name);

    const existing = await this.prisma.genre.findFirst({
      where: {
        OR: [{ name: createGenreDto.name }, { slug }],
      },
    });
    if (existing) {
      throw new ConflictException('Genre with this name or slug already exists');
    }

    return this.prisma.genre.create({
      data: {
        name: createGenreDto.name,
        slug,
      },
    });
  }

  async findAll() {
    return this.prisma.genre.findMany({
      include: {
        _count: {
          select: { books: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID ${id} not found`);
    }

    return genre;
  }

  async update(id: number, updateGenreDto: UpdateGenreDto) {
    await this.findOne(id);

    const data: { name?: string; slug?: string } = {};
    if (updateGenreDto.name !== undefined) {
      data.name = updateGenreDto.name;
    }
    if (updateGenreDto.slug !== undefined) {
      data.slug = this.toSlug(updateGenreDto.slug);
    }

    return this.prisma.genre.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.genre.delete({
      where: { id },
    });
  }
}
