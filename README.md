# Library Management System

A REST API and data layer for a Library Management System, built with **NestJS**, **Prisma ORM**, **PostgreSQL**, **JWT Authentication**, and **Role-Based Access Control (RBAC)**.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Schema Decisions](#schema-decisions)
- [Data Models and ERD](#data-models-and-erd)
- [Prerequisites and Local PostgreSQL Setup](#prerequisites-and-local-postgresql-setup)
- [Environment Configuration](#environment-configuration)
- [Prisma Workflow (Migrations and Seeding)](#prisma-workflow-migrations-and-seeding)
- [API Endpoints](#api-endpoints)
- [Authentication, Validation & Rate Limiting](#authentication-validation--rate-limiting)
- [Running and Testing the Application](#running-and-testing-the-application)
- [Postman Collection](#postman-collection)
- [Verification Checklist](#verification-checklist)

---

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/          # Register, login, JwtStrategy, JwtAuthGuard, @Roles, RolesGuard
│   │   ├── books/         # Books CRUD, filtering, search, pagination, DTOs
│   │   ├── genres/        # Genres CRUD, DTOs
│   │   ├── prisma/        # Global PrismaModule & PrismaService
│   │   ├── users/         # Authenticated user profile endpoint
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── test/
├── docs/
│   └── postman_collection.json
└── README.md
```

---

## Schema Decisions

`Book` references `Genre` via a `genreId` foreign key rather than embedding the genre name directly, because many books share one genre and genres are managed independently (renaming a genre should not require updating every book). `User` stores a `role` field using a `Role` enum so PostgreSQL and TypeScript both reject any value other than `PATRON` or `LIBRARIAN`.

### Why Book References Genre Rather Than Embedding It

1. **Elimination of Data Redundancy & Normalization**: Genre attributes (`name`, `slug`) are stored once in `Genre` (3NF) rather than duplicated across book records.
2. **Preventing Update and Deletion Anomalies**: Updating a genre name or slug requires a single update on `Genre`, immediately reflecting across all linked books.
3. **Referential Integrity**: `@relation(fields: [genreId], references: [id])` enforces foreign key constraints at the database level.
4. **Efficient Catalog Queries**: Dedicated `Genre` records support fast category lookups and book count aggregations.

### Modeling in Prisma vs. a Document Database

In a document database (such as MongoDB with Mongoose), genres are often embedded as strings or subdocuments inside book documents to optimize single-document reads without joins. With Prisma and PostgreSQL, relationships, constraints, and migrations are explicitly defined in `api/prisma/schema.prisma`, and joins are requested declaratively with full TypeScript type safety.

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
        string password
        Role role
    }

    Genre {
        int id PK
        string name UK
        string slug UK
    }

    Book {
        int id PK
        string title
        string author
        string isbn UK
        string description
        string coverImage
        int totalCopies
        int availableCopies
        int genreId FK
        datetime createdAt
    }

    Review {
        int id PK
        int rating
        string comment
        int bookId FK
        int userId FK
        datetime createdAt
    }

    Genre ||--o{ Book : "categorizes"
    Book ||--o{ Review : "receives"
    User ||--o{ Review : "authors"
```

---

## Prerequisites and Local PostgreSQL Setup

You can run PostgreSQL locally using either **Docker** (recommended) or **Native Linux PostgreSQL**.

### Option A: Using Docker (Recommended)

```bash
docker run --name pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:18
docker exec -it pg psql -U postgres -c "CREATE DATABASE library_db;"
```

### Option B: Native PostgreSQL on Linux

```bash
sudo dnf install -y postgresql-server postgresql-contrib
sudo postgresql-setup --initdb
sudo systemctl enable --now postgresql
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

Configure the variables in `api/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
OBSERVE_APP_KEY="YOUR_APP_KEY"
OBSERVE_APP_SECRET="YOUR_APP_SECRET"
```

---

## Prisma Workflow (Migrations and Seeding)

All database commands are run from `api/`:

```bash
cd api
pnpm install
npx prisma migrate dev
pnpm run prisma:seed
```

`prisma/seed.ts` seeds:

- **4 Genres** (`Fantasy`, `Science Fiction`, `Mystery`, `Biography`)
- **16 Books** distributed across the 4 genres
- **3 Users** (1 `LIBRARIAN` and 2 `PATRON` accounts)
- **2 Sample Reviews**

---

## API Endpoints

### Auth & Users

| Method | Path             | Auth / Role        | Description                                                   |
| :----- | :--------------- | :----------------- | :------------------------------------------------------------ |
| `POST` | `/auth/register` | Public             | Register a new user (`bcrypt` password hash) and return a JWT |
| `POST` | `/auth/login`    | Public (Throttled) | Authenticate user and return a JWT (limited to 5 req / 60s)   |
| `GET`  | `/users/profile` | Bearer JWT         | Return the authenticated user payload from `req.user`         |

### Genres

| Method   | Path          | Auth / Role              | Description                                    |
| :------- | :------------ | :----------------------- | :--------------------------------------------- |
| `GET`    | `/genres`     | Public                   | List all genres with book counts               |
| `GET`    | `/genres/:id` | Public                   | Get a single genre with its books              |
| `POST`   | `/genres`     | Bearer JWT (`LIBRARIAN`) | Create a new genre (auto-slugifies if omitted) |
| `PATCH`  | `/genres/:id` | Bearer JWT (`LIBRARIAN`) | Update a genre                                 |
| `DELETE` | `/genres/:id` | Bearer JWT (`LIBRARIAN`) | Delete a genre                                 |

### Books

| Method   | Path         | Auth / Role              | Description                                                                  |
| :------- | :----------- | :----------------------- | :--------------------------------------------------------------------------- |
| `GET`    | `/books`     | Public                   | List books with optional `genreId`, `search` (title/author), `page`, `limit` |
| `GET`    | `/books/:id` | Public                   | Get a single book with genre and reviews                                     |
| `POST`   | `/books`     | Bearer JWT (`LIBRARIAN`) | Create a new book                                                            |
| `PATCH`  | `/books/:id` | Bearer JWT (`LIBRARIAN`) | Update a book                                                                |
| `DELETE` | `/books/:id` | Bearer JWT (`LIBRARIAN`) | Delete a book                                                                |

---

## Authentication, Validation & Rate Limiting

- **Global Validation & CORS**: Configured in `api/src/main.ts` with `app.useGlobalPipes(new ValidationPipe({ whitelist: true }))` and `app.enableCors()`.
- **DTO Validation**: All `POST` and `PATCH` endpoints validate payloads with `class-validator` DTOs (`CreateBookDto`, `UpdateBookDto`, `CreateGenreDto`, `UpdateGenreDto`, `RegisterDto`, `LoginDto`).
- **JWT & RBAC**: `JwtStrategy` validates bearer tokens using `JWT_SECRET`, `JwtAuthGuard` protects authenticated routes, and `@Roles(Role.LIBRARIAN)` + `RolesGuard` restricts catalog mutations to librarian accounts.
- **Rate Limiting**: `@nestjs/throttler` is configured in `AppModule` and applied to `POST /auth/login` (`limit: 5`, `ttl: 60000`).

---

## Running and Testing the Application

From `api/`:

```bash
# Development server (watch mode)
pnpm run start:dev

# Production build
pnpm run build

# Lint
pnpm run lint

# Unit tests (Vitest)
pnpm run test

# End-to-end tests
pnpm run test:e2e
```

---

## Postman Collection

Import [`docs/postman_collection.json`](docs/postman_collection.json) into Postman to test every endpoint. Running the **Login User** request automatically stores the returned `access_token` in the `token` collection variable for protected requests.

---

## Verification Checklist

| Requirement                                               | Path                                                             | Status         |
| :-------------------------------------------------------- | :--------------------------------------------------------------- | :------------- |
| Prisma schema (`User`, `Genre`, `Book`, `Review`, `Role`) | `api/prisma/schema.prisma`                                       | ✅ Implemented |
| Database seed script (4 genres, 16 books, 3 users)        | `api/prisma/seed.ts`                                             | ✅ Implemented |
| Genres full CRUD & DTOs                                   | `api/src/genres/`                                                | ✅ Implemented |
| Books filtering, search, pagination & DTOs                | `api/src/books/`                                                 | ✅ Implemented |
| Auth (`register`, `login`, `bcrypt`, JWT, `Throttler`)    | `api/src/auth/`                                                  | ✅ Implemented |
| RBAC (`@Roles()`, `RolesGuard`)                           | `api/src/auth/roles.decorator.ts`, `api/src/auth/roles.guard.ts` | ✅ Implemented |
| Authenticated user profile (`GET /users/profile`)         | `api/src/users/users.controller.ts`                              | ✅ Implemented |
| Global `ValidationPipe` & CORS                            | `api/src/main.ts`                                                | ✅ Implemented |
| Postman collection                                        | `docs/postman_collection.json`                                   | ✅ Implemented |
