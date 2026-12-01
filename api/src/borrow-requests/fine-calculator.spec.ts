import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 for an on-time return', () => {
    const dueDate = new Date('2026-12-10T00:00:00Z');
    const returnDate = new Date('2026-12-09T12:00:00Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
    expect(calculateFine(dueDate, dueDate, 2)).toBe(0);
  });

  it('calculates fine for a late return based on days overdue and daily rate', () => {
    const dueDate = new Date('2026-12-10T00:00:00Z');
    const returnDate = new Date('2026-12-13T00:00:00Z');

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(4.5);
  });
});
