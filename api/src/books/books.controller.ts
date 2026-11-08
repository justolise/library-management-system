import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { BooksService } from './books.service.js';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async getBooks() {
    return this.booksService.findAll();
  }

  @Get(':id')
  async getBookById(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
}
