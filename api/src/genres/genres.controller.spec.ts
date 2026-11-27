import { Test, TestingModule } from '@nestjs/testing';
import { GenresController } from './genres.controller.js';
import { GenresService } from './genres.service.js';

describe('GenresController', () => {
  let controller: GenresController;
  let service: GenresService;

  const mockGenre = {
    id: 1,
    name: 'Fantasy',
    slug: 'fantasy',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GenresController],
      providers: [
        {
          provide: GenresService,
          useValue: {
            create: vi.fn().mockResolvedValue(mockGenre),
            findAll: vi.fn().mockResolvedValue([mockGenre]),
            findOne: vi.fn().mockResolvedValue(mockGenre),
            update: vi.fn().mockResolvedValue({ ...mockGenre, name: 'Sci-Fi' }),
            remove: vi.fn().mockResolvedValue(mockGenre),
          },
        },
      ],
    }).compile();

    controller = module.get<GenresController>(GenresController);
    service = module.get<GenresService>(GenresService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a genre', async () => {
    const result = await controller.create({ name: 'Fantasy' });
    expect(result).toEqual(mockGenre);
    expect(service.create).toHaveBeenCalledWith({ name: 'Fantasy' });
  });

  it('should return all genres', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockGenre]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return one genre by id', async () => {
    const result = await controller.findOne(1);
    expect(result).toEqual(mockGenre);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('should update a genre', async () => {
    const result = await controller.update(1, { name: 'Sci-Fi' });
    expect(result.name).toBe('Sci-Fi');
    expect(service.update).toHaveBeenCalledWith(1, { name: 'Sci-Fi' });
  });

  it('should remove a genre', async () => {
    const result = await controller.remove(1);
    expect(result).toEqual(mockGenre);
    expect(service.remove).toHaveBeenCalledWith(1);
  });
});
