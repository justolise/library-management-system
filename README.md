# Library Management System

A robust data layer and REST API for a modern Library Catalog, built with **NestJS**, **Prisma ORM**, and **PostgreSQL**.

---

## Table of Contents

- [Schema Decisions](#schema-decisions)
- [Data Models and ERD](#data-models-and-erd)
- [Prerequisites and Local PostgreSQL Setup](#prerequisites-and-local-postgresql-setup)
- [Environment Configuration](#environment-configuration)
- [Prisma Workflow (Migrations and Seeding)](#prisma-workflow-migrations-and-seeding)
- [NestJS CLI Generation Guide](#nestjs-cli-generation-guide)
  - [Generating Modules, Services, and Controllers](#generating-modules-services-and-controllers)
  - [Injecting PrismaService](#injecting-prismaservice)
- [Running the Application](#running-the-application)
- [Verification Checklist](#verification-checklist)

---

## Schema Decisions

Book references Genre via a genreId foreign key rather than embedding the genre name directly, because many books share one genre and genres are managed independently (renaming a genre should not require updating every book). User stores a `role` field using a Role enum so Postgres and TypeScript both reject any value other than PATRON or LIBRARIAN.

### Why Book References Genre Rather Than Embedding It

In this schema design, `Book` maintains a relational foreign key reference (`genreId`) to an independent `Genre` model rather than embedding genre information (such as a string label or nested sub-document) directly within each book record:

1. **Elimination of Data Redundancy & Normalization**:
   - In a library catalog with thousands of books, many books share the exact same genre (e.g., "Science Fiction", "Historical Fiction"). Embedding genre titles and descriptions across every book leads to massive duplication.
   - Normalizing `Genre` into its own entity conforms to Third Normal Form (3NF), ensuring genre attributes are stored once in a single source of truth.

2. **Preventing Update and Deletion Anomalies**:
   - If a genre name is renamed (e.g., "Sci-Fi" changed to "Science Fiction") or its description is updated, in an embedded schema, every single matching book record must be located and modified. If an update fails midway, data becomes inconsistent.
   - With an explicit relation, updating a genre requires a single `UPDATE genres WHERE id = ...` statement, immediately reflecting across all associated books without risking data drift.

3. **Referential Integrity and Categorical Validation**:
   - Using Prisma's `@relation(fields: [genreId], references: [id])`, foreign key constraints are enforced at the database engine level (PostgreSQL). Books cannot accidentally reference non-existent genres, and misspellings ("SciFi", "Science-Fiction", "scifi") that fracture catalog filtering are prevented.

4. **Efficient Catalog Queries, Filtering, and Aggregations**:
   - Having a dedicated `Genre` table allows instant queries such as `SELECT * FROM genres` for category navigation sidebars or dropdowns without scanning millions of books.
   - It also enables aggregate statistics (e.g., book counts per genre, most popular genres) through simple indexed joins (`include: { genre: true }` in Prisma).

### Modeling in Prisma vs. a Document Database (Stretch Reflection)

> **Observation**: In a document database (like MongoDB with Mongoose), genres are frequently embedded as an array of strings or subdocuments within the book document (`genres: ["Sci-Fi", "Fantasy"]`) to optimize for atomic, single-document read operations without joins.
>
> **Difference with Prisma & Relational Modeling**:
>
> 1. **Explicit Schema & Strict Types**: Every entity, relation type (one-to-many, many-to-many), and foreign key constraint must be explicitly declared ahead of time in `schema.prisma`.
> 2. **Controlled Migrations**: Schema alterations require managed migration SQL files (`npx prisma migrate dev`), creating a version-controlled database history rather than flexible runtime document shapes.
> 3. **Declarative Relations with Type-Safe Joins**: Instead of denormalizing data to avoid joins, Prisma generates type-safe query relations where joins are requested declaratively (`prisma.book.findMany({ include: { genre: true, reviews: true } })`), providing the performance and consistency of relational engines with full TypeScript intellisense.

---

## Data Models and ERD

```mermaid
erDiagram
    Role {
        PATRON PATRON
        LIBRARIAN LIBRARIAN
    }

    User {
        int id PK
        string email UK
        string name
        Role role
        datetime createdAt
        datetime updatedAt
    }

    Genre {
        int id PK
        string name UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    Book {
        int id PK
        string title
        string author
        string isbn UK
        int publishedYear
        int genreId FK
        datetime createdAt
        datetime updatedAt
    }

    Review {
        int id PK
        int rating
        string comment
        int bookId FK
        int userId FK
        datetime createdAt
        datetime updatedAt
    }

    Genre ||--o{ Book : "categorizes"
    Book ||--o{ Review : "receives"
    User ||--o{ Review : "authors"
```

---

## Prerequisites and Local PostgreSQL Setup

You can run PostgreSQL locally using either **Docker** (recommended) or **Native Linux PostgreSQL**.

### Option A: Using Docker (Recommended)

1. Start a PostgreSQL container:

   ```bash
   docker run --name pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:18
   ```

2. Create the application database:

   ```bash
   docker exec -it pg psql -U postgres -c "CREATE DATABASE library_db;"
   ```

3. Start or stop the container whenever needed:

   ```bash
   docker start pg
   docker stop pg
   ```

### Option B: Native PostgreSQL on Fedora / Linux

1. Install PostgreSQL:

   ```bash
   sudo dnf install -y postgresql-server postgresql-contrib
   sudo postgresql-setup --initdb
   sudo systemctl enable --now postgresql
   ```

2. Create user and database:

   ```bash
   sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
   sudo -u postgres psql -c "CREATE DATABASE library_db;"
   ```

---

## Environment Configuration

Copy the example environment file inside `api/`:

```bash
cd api
cp .env.example .env
```

Ensure your `.env` contains:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_db?schema=public"
```

---

## Prisma Workflow (Migrations and Seeding)

All database commands are run from the `api/` directory (or via root convenience scripts):

### 1. Apply Schema Migrations

```bash
cd api
npx prisma migrate dev --name init_library_schema
```

This runs the migration SQL, applies schema constraints, and generates the latest `@prisma/client`.

### 2. Run Database Seeding

```bash
npx prisma db seed
```

This executes `prisma/seed.ts`, inserting:

- **5 Genres** (`Science Fiction`, `Fantasy`, `Mystery & Thriller`, `Historical Fiction`, `Technology & Science`)
- **16 Books** distributed across all genres with valid ISBNs and publication years
- **3 Users** with distinct `LIBRARIAN` and `PATRON` roles
- **Sample Reviews** linking books and users

---

## NestJS CLI Generation Guide

NestJS provides a powerful CLI to scaffold modules, services, and controllers adhering to clean architecture.

### Generating Modules, Services, and Controllers

To generate a new feature domain (for example, `books`):

```bash
cd api

# 1. Generate the feature Module
nest g module books

# 2. Generate the Service for business logic & database queries
nest g service books --no-spec

# 3. Generate the Controller for HTTP request handling
nest g controller books --no-spec

# OR Generate full CRUD boilerplate (controller, service, DTOs, entities) in one shot:
nest g resource books
```

### Injecting PrismaService

Because `PrismaModule` is configured with the `@Global()` decorator in `src/prisma/prisma.module.ts`, `PrismaService` can be injected directly into any service constructor without needing manual re-imports in feature modules:

```typescript
// api/src/books/books.service.ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  // Fetch all books with their genre and review details
  async findAll() {
    return this.prisma.book.findMany({
      include: {
        genre: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true, role: true } },
          },
        },
      },
    });
  }

  // Find book by ID
  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true, reviews: true },
    });
    if (!book) throw new NotFoundException(`Book with ID ${id} not found`);
    return book;
  }
}
```

```typescript
// api/src/books/books.controller.ts
import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { BooksService } from "./books.service.js";

@Controller("books")
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async getBooks() {
    return this.booksService.findAll();
  }

  @Get(":id")
  async getBookById(@Param("id", ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
}
```

---

## Running the Application

From `api/`:

```bash
# Start in watch/development mode
pnpm run start:dev

# Build for production
pnpm run build

# Run unit tests
pnpm run test
```

From repository root:

```bash
pnpm start:dev
pnpm test
pnpm seed
```

---

## Verification Checklist

| Requirement                               | Path                               | Status                        |
| :---------------------------------------- | :--------------------------------- | :---------------------------- |
| Role Enum (`PATRON`, `LIBRARIAN`)         | `api/prisma/schema.prisma`         | ✅ Implemented                |
| `User` model using Role                   | `api/prisma/schema.prisma`         | ✅ Implemented                |
| `Genre` model                             | `api/prisma/schema.prisma`         | ✅ Implemented                |
| `Book` model with `genreId` `@relation`   | `api/prisma/schema.prisma`         | ✅ Implemented                |
| Review model (Stretch goal)               | `api/prisma/schema.prisma`         | ✅ Implemented                |
| Seed script (15+ books, 4+ genres)        | `api/prisma/seed.ts`               | ✅ 16 Books & 5 Genres Seeded |
| `PrismaService` (`$connect()` on init)    | `api/src/prisma/prisma.service.ts` | ✅ Implemented & Tested       |
| Environment example with placeholder      | `api/.env.example`                 | ✅ Implemented                |
| Schema Decisions & Document DB reflection | `README.md`                        | ✅ Documented                 |
