import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

describe('BooksController', () => {
  let controller: BooksController;
  let service: BooksService;

  const mockBook = {
    id: 1,
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441172719',
    description: 'Set on the desert planet Arrakis...',
    coverImage: null,
    totalCopies: 3,
    availableCopies: 3,
    genreId: 1,
    genre: { id: 1, name: 'Science Fiction', slug: 'science-fiction' },
    reviews: [],
    createdAt: new Date(),
  };

  const mockPaginatedBooks = {
    data: [mockBook],
    meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: {
            findAll: vi.fn().mockResolvedValue(mockPaginatedBooks),
            findOne: vi.fn().mockResolvedValue(mockBook),
            create: vi.fn().mockResolvedValue(mockBook),
            update: vi.fn().mockResolvedValue({ ...mockBook, totalCopies: 5 }),
            remove: vi.fn().mockResolvedValue(mockBook),
          },
        },
      ],
    }).compile();

    controller = module.get<BooksController>(BooksController);
    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getBooks', () => {
    it('should return paginated books and forward query filters', async () => {
      const result = await controller.getBooks('1', 'Dune', '2', '5');
      expect(result).toEqual(mockPaginatedBooks);
      expect(service.findAll).toHaveBeenCalledWith({
        genreId: 1,
        search: 'Dune',
        page: 2,
        limit: 5,
      });
    });
  });

  describe('getBookById', () => {
    it('should return a book by id', async () => {
      const result = await controller.getBookById(1);
      expect(result).toEqual(mockBook);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('createBook', () => {
    it('should create a book', async () => {
      const dto = {
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '9780441172719',
        totalCopies: 3,
        genreId: 1,
      };
      const result = await controller.createBook(dto);
      expect(result).toEqual(mockBook);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('updateBook', () => {
    it('should update a book', async () => {
      const result = await controller.updateBook(1, { totalCopies: 5 });
      expect(result.totalCopies).toBe(5);
      expect(service.update).toHaveBeenCalledWith(1, { totalCopies: 5 });
    });
  });

  describe('removeBook', () => {
    it('should delete a book', async () => {
      const result = await controller.removeBook(1);
      expect(result).toEqual(mockBook);
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
