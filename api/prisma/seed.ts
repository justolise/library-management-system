import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Seed Genres (At least 4 genres required)
  const sciFi = await prisma.genre.upsert({
    where: { name: 'Science Fiction' },
    update: {},
    create: {
      name: 'Science Fiction',
      description: 'Speculative fiction exploring futuristic concepts, advanced science, and space travel.',
    },
  });

  const fantasy = await prisma.genre.upsert({
    where: { name: 'Fantasy' },
    update: {},
    create: {
      name: 'Fantasy',
      description: 'Speculative fiction set in fictional universes, inspired by myth, magic, and folklore.',
    },
  });

  const mystery = await prisma.genre.upsert({
    where: { name: 'Mystery & Thriller' },
    update: {},
    create: {
      name: 'Mystery & Thriller',
      description: 'Suspenseful narratives involving investigations, crimes, secrets, and puzzles.',
    },
  });

  const historical = await prisma.genre.upsert({
    where: { name: 'Historical Fiction' },
    update: {},
    create: {
      name: 'Historical Fiction',
      description: 'Fictional narratives set authentically within real past historical periods and events.',
    },
  });

  const nonFiction = await prisma.genre.upsert({
    where: { name: 'Technology & Science' },
    update: {},
    create: {
      name: 'Technology & Science',
      description: 'Informational works on computing, software architecture, mathematics, and natural science.',
    },
  });

  console.log('✅ Seeded 5 Genres');

  // 2. Seed Books (At least 15 books distributed across genres)
  const booksData = [
    // Science Fiction (5 books)
    {
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '978-0441172719',
      publishedYear: 1965,
      genreId: sciFi.id,
    },
    {
      title: 'Neuromancer',
      author: 'William Gibson',
      isbn: '978-0441569595',
      publishedYear: 1984,
      genreId: sciFi.id,
    },
    {
      title: 'Foundation',
      author: 'Isaac Asimov',
      isbn: '978-0553293357',
      publishedYear: 1951,
      genreId: sciFi.id,
    },
    {
      title: 'Hyperion',
      author: 'Dan Simmons',
      isbn: '978-0553283686',
      publishedYear: 1989,
      genreId: sciFi.id,
    },
    {
      title: 'The Left Hand of Darkness',
      author: 'Ursula K. Le Guin',
      isbn: '978-0441478125',
      publishedYear: 1969,
      genreId: sciFi.id,
    },

    // Fantasy (4 books)
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '978-0547928227',
      publishedYear: 1937,
      genreId: fantasy.id,
    },
    {
      title: 'The Fellowship of the Ring',
      author: 'J.R.R. Tolkien',
      isbn: '978-0547928210',
      publishedYear: 1954,
      genreId: fantasy.id,
    },
    {
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      isbn: '978-0756404741',
      publishedYear: 2007,
      genreId: fantasy.id,
    },
    {
      title: 'The Way of Kings',
      author: 'Brandon Sanderson',
      isbn: '978-0765326355',
      publishedYear: 2010,
      genreId: fantasy.id,
    },

    // Mystery & Thriller (4 books)
    {
      title: 'The Hound of the Baskervilles',
      author: 'Arthur Conan Doyle',
      isbn: '978-0141439228',
      publishedYear: 1902,
      genreId: mystery.id,
    },
    {
      title: 'The Big Sleep',
      author: 'Raymond Chandler',
      isbn: '978-0394758282',
      publishedYear: 1939,
      genreId: mystery.id,
    },
    {
      title: 'And Then There Were None',
      author: 'Agatha Christie',
      isbn: '978-0062073488',
      publishedYear: 1939,
      genreId: mystery.id,
    },
    {
      title: 'The Girl with the Dragon Tattoo',
      author: 'Stieg Larsson',
      isbn: '978-0307949486',
      publishedYear: 2005,
      genreId: mystery.id,
    },

    // Historical Fiction (3 books)
    {
      title: 'All the Light We Cannot See',
      author: 'Anthony Doerr',
      isbn: '978-1476746586',
      publishedYear: 2014,
      genreId: historical.id,
    },
    {
      title: 'The Book Thief',
      author: 'Markus Zusak',
      isbn: '978-0375842207',
      publishedYear: 2005,
      genreId: historical.id,
    },
    {
      title: 'A Tale of Two Cities',
      author: 'Charles Dickens',
      isbn: '978-0141439600',
      publishedYear: 1859,
      genreId: historical.id,
    },
  ];

  for (const book of booksData) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        genreId: book.genreId,
        title: book.title,
        author: book.author,
        publishedYear: book.publishedYear,
      },
      create: book,
    });
  }

  console.log(`✅ Seeded ${booksData.length} Books across genres`);

  // 3. Seed Users with Roles (LIBRARIAN and PATRON)
  const librarian = await prisma.user.upsert({
    where: { email: 'sarah.librarian@library.org' },
    update: {},
    create: {
      email: 'sarah.librarian@library.org',
      name: 'Sarah Jenkins',
      role: Role.LIBRARIAN,
    },
  });

  const patronBob = await prisma.user.upsert({
    where: { email: 'bob.patron@example.com' },
    update: {},
    create: {
      email: 'bob.patron@example.com',
      name: 'Bob Miller',
      role: Role.PATRON,
    },
  });

  const patronAlice = await prisma.user.upsert({
    where: { email: 'alice.patron@example.com' },
    update: {},
    create: {
      email: 'alice.patron@example.com',
      name: 'Alice Johnson',
      role: Role.PATRON,
    },
  });

  console.log('✅ Seeded Users (Librarian & Patrons)');

  // 4. Seed Reviews (Stretch Goal)
  const dune = await prisma.book.findUnique({ where: { isbn: '978-0441172719' } });
  const hobbit = await prisma.book.findUnique({ where: { isbn: '978-0547928227' } });

  if (dune && patronBob) {
    const existingReview = await prisma.review.findFirst({
      where: { bookId: dune.id, userId: patronBob.id },
    });
    if (!existingReview) {
      await prisma.review.create({
        data: {
          bookId: dune.id,
          userId: patronBob.id,
          rating: 5,
          comment: 'A science fiction masterpiece! Complex world-building and political intrigue.',
        },
      });
    }
  }

  if (hobbit && patronAlice) {
    const existingReview = await prisma.review.findFirst({
      where: { bookId: hobbit.id, userId: patronAlice.id },
    });
    if (!existingReview) {
      await prisma.review.create({
        data: {
          bookId: hobbit.id,
          userId: patronAlice.id,
          rating: 5,
          comment: 'Delightful adventure that began the Tolkien legendarium. Great for all ages!',
        },
      });
    }
  }

  console.log('✅ Seeded Reviews (Stretch)');
  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

