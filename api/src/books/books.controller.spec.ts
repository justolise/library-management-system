import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

describe('BooksController', () => {
  let controller: BooksController;
  let service: BooksService;

  const mockBooks = [
    {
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
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: {
            findAll: vi.fn().mockResolvedValue(mockBooks),
            findOne: vi.fn().mockImplementation((id: number) => {
              const book = mockBooks.find((b) => b.id === id);
              return Promise.resolve(book ?? null);
            }),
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
    it('should return a list of books', async () => {
      const result = await controller.getBooks();
      expect(result).toEqual(mockBooks);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('getBookById', () => {
    it('should return a book by id', async () => {
      const result = await controller.getBookById(1);
      expect(result).toEqual(mockBooks[0]);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });
});
