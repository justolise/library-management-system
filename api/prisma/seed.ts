import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing records to allow clean re-runs
  await prisma.booking.deleteMany();
  await prisma.space.deleteMany();
  await prisma.borrowRequest.deleteMany();
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  // 1. Seed Genres (At least 4 genres required)
  const genreNames = ['Fantasy', 'Science Fiction', 'Mystery', 'Biography'];
  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.create({
        data: {
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
        },
      }),
    ),
  );

  console.log(`✅ Created ${genres.length} Genres: ${genreNames.join(', ')}`);

  // 2. Seed Books (16 books distributed across the 4 genres)
  const sampleBooks = [
    // Fantasy (4 books)
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      genre: 'Fantasy',
      isbn: '9780547928227',
      description: 'A reluctant hobbit sets out on a quest to win a share of the treasure guarded by Smaug the dragon.',
    },
    {
      title: 'The Fellowship of the Ring',
      author: 'J.R.R. Tolkien',
      genre: 'Fantasy',
      isbn: '9780547928210',
      description: 'The first part of the legendary Lord of the Rings trilogy, beginning Frodo Baggins’ perilous journey.',
    },
    {
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      genre: 'Fantasy',
      isbn: '9780756404741',
      description: 'The tale of Kvothe, from his childhood in a troupe of traveling players to his years as a legendary wizard.',
    },
    {
      title: 'The Way of Kings',
      author: 'Brandon Sanderson',
      genre: 'Fantasy',
      isbn: '9780765326355',
      description: 'An epic fantasy set in the storm-swept world of Roshar where ancient Knights Radiant must rise again.',
    },

    // Science Fiction (4 books)
    {
      title: 'Dune',
      author: 'Frank Herbert',
      genre: 'Science Fiction',
      isbn: '9780441172719',
      description: 'Set on the desert planet Arrakis, Dune tells the story of Paul Atreides and the battle for the galaxy’s most vital resource.',
    },
    {
      title: 'Neuromancer',
      author: 'William Gibson',
      genre: 'Science Fiction',
      isbn: '9780441569595',
      description: 'A washed-up computer hacker is hired by a mysterious employer to pull off the ultimate cyber hack.',
    },
    {
      title: 'Foundation',
      author: 'Isaac Asimov',
      genre: 'Science Fiction',
      isbn: '9780553293357',
      description: 'The story of the Foundation, a band of scientists seeking to preserve knowledge as the Galactic Empire falls.',
    },
    {
      title: 'Hyperion',
      author: 'Dan Simmons',
      genre: 'Science Fiction',
      isbn: '9780553283686',
      description: 'Seven pilgrims journey to the mysterious Time Tombs on Hyperion to meet the terrifying entity known as the Shrike.',
    },

    // Mystery (4 books)
    {
      title: 'The Big Sleep',
      author: 'Raymond Chandler',
      genre: 'Mystery',
      isbn: '9780394758282',
      description: 'Private investigator Philip Marlowe investigates a case of extortion that spirals into murder and corruption.',
    },
    {
      title: 'The Hound of the Baskervilles',
      author: 'Arthur Conan Doyle',
      genre: 'Mystery',
      isbn: '9780141439228',
      description: 'Sherlock Holmes and Dr. Watson investigate the curse of a supernatural hound haunting Dartmoor.',
    },
    {
      title: 'And Then There Were None',
      author: 'Agatha Christie',
      genre: 'Mystery',
      isbn: '9780062073488',
      description: 'Ten strangers are invited to an isolated island mansion, where they are picked off one by one.',
    },
    {
      title: 'The Girl with the Dragon Tattoo',
      author: 'Stieg Larsson',
      genre: 'Mystery',
      isbn: '9780307949486',
      description: 'A journalist and an enigmatic hacker team up to solve a decades-old disappearance of a young woman.',
    },

    // Biography (4 books)
    {
      title: 'Educated',
      author: 'Tara Westover',
      genre: 'Biography',
      isbn: '9780399590504',
      description: 'A memoir of a woman who leaves her survivalist family in Idaho and strives to achieve higher education.',
    },
    {
      title: 'Steve Jobs',
      author: 'Walter Isaacson',
      genre: 'Biography',
      isbn: '9781451648539',
      description: 'The definitive biography of Apple co-founder Steve Jobs, based on years of exclusive interviews.',
    },
    {
      title: 'The Diary of a Young Girl',
      author: 'Anne Frank',
      genre: 'Biography',
      isbn: '9780553296983',
      description: 'The poignant diary of a Jewish girl hiding with her family from Nazi persecution in wartime Amsterdam.',
    },
    {
      title: 'Long Walk to Freedom',
      author: 'Nelson Mandela',
      genre: 'Biography',
      isbn: '9780316541411',
      description: 'The inspiring autobiography of Nelson Mandela, recounting his struggle against apartheid and journey to the presidency.',
    },
  ];

  for (const book of sampleBooks) {
    const matchedGenre = genres.find((g) => g.name === book.genre);
    if (!matchedGenre) {
      throw new Error(`Genre not found for book: ${book.title}`);
    }

    await prisma.book.create({
      data: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        description: book.description,
        totalCopies: 3,
        availableCopies: 3,
        genreId: matchedGenre.id,
      },
    });
  }

  console.log(`✅ Created ${sampleBooks.length} Books distributed across genres`);

  // 3. Seed Users (with Role enum: LIBRARIAN and PATRON)
  const librarian = await prisma.user.create({
    data: {
      email: 'sarah.librarian@library.org',
      password: 'hashed_secure_password_librarian',
      role: Role.LIBRARIAN,
    },
  });

  const patronBob = await prisma.user.create({
    data: {
      email: 'bob.patron@example.com',
      password: 'hashed_secure_password_bob',
      role: Role.PATRON,
    },
  });

  const patronAlice = await prisma.user.create({
    data: {
      email: 'alice.patron@example.com',
      password: 'hashed_secure_password_alice',
      role: Role.PATRON,
    },
  });

  console.log('✅ Seeded Users (Librarian & Patrons)');

  // 4. Seed Reviews (Stretch Goal)
  const dune = await prisma.book.findUnique({ where: { isbn: '9780441172719' } });
  const hobbit = await prisma.book.findUnique({ where: { isbn: '9780547928227' } });

  if (dune && patronBob) {
    await prisma.review.create({
      data: {
        bookId: dune.id,
        userId: patronBob.id,
        rating: 5,
        comment: 'A science fiction masterpiece! Complex world-building and political intrigue.',
      },
    });
  }

  if (hobbit && patronAlice) {
    await prisma.review.create({
      data: {
        bookId: hobbit.id,
        userId: patronAlice.id,
        rating: 5,
        comment: 'Delightful adventure that began the Tolkien legendarium. Great for all ages!',
      },
    });
  }

  console.log('✅ Seeded Reviews (Stretch)');

  // 5. Seed Study Spaces
  const spaces = [
    { name: 'Quiet Study Pod A', capacity: 1, location: '2nd Floor East' },
    { name: 'Quiet Study Pod B', capacity: 1, location: '2nd Floor East' },
    { name: 'Group Collaboration Room 1', capacity: 6, location: '3rd Floor' },
    { name: 'Media & Research Lab', capacity: 4, location: '1st Floor West' },
    { name: 'Reading Terrace Desk', capacity: 2, location: 'Mezzanine' },
  ];

  for (const space of spaces) {
    await prisma.space.create({ data: space });
  }

  console.log(`✅ Seeded ${spaces.length} Study Spaces`);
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
