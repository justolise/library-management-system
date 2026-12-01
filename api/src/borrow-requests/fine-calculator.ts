const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1,
): number {
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  const returned = returnDate instanceof Date ? returnDate : new Date(returnDate);

  const diffMs = returned.getTime() - due.getTime();
  if (diffMs <= 0) {
    return 0;
  }

  const daysLate = Math.ceil(diffMs / MS_PER_DAY);
  return Number((daysLate * ratePerDay).toFixed(2));
}
