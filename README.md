# TanStack Start Todo App

A full-stack Todo application built with TanStack Start, demonstrating modern React patterns, server-side rendering, and seamless database integration.

## 🛠️ Tech Stack

### Core Technologies

- **Node.js**: v22.21.1
- **npm**: v10.9.4
- **React**: v19.2.0
- **TypeScript**: v5.7.2

### Main Frameworks & Libraries

- **[TanStack Start](https://tanstack.com/start)**: Full-stack React framework with SSR/SSG capabilities
- **[TanStack Router](https://tanstack.com/router)**: Type-safe file-based routing
- **[Drizzle ORM](https://orm.drizzle.team/)**: v0.39.0 - TypeScript ORM for PostgreSQL
- **[Drizzle Kit](https://orm.drizzle.team/kit-docs/overview)**: v0.30.6 - Database migration toolkit
- **[Shadcn UI](https://ui.shadcn.com/)**: Re-usable component library built with Radix UI
- **[Tailwind CSS](https://tailwindcss.com/)**: v4.0.6 - Utility-first CSS framework
- **[Zod](https://zod.dev/)**: v4.1.13 - TypeScript-first schema validation

### Database

- **PostgreSQL**: v17.0 (via Docker)
- **pg**: PostgreSQL client for Node.js

### Development Tools

- **Vite**: v7.1.7 - Fast build tool and dev server
- **Vitest**: v3.0.5 - Unit testing framework
- **ESLint** & **Prettier**: Code linting and formatting

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

1. **Node.js** (v22.21.1 or higher)
2. **npm** (v10.9.4 or higher)
3. **Docker** & **Docker Compose** (for PostgreSQL database)

## 🗄️ Database Setup

### Docker Configuration

This project uses Docker to run a PostgreSQL database. The `docker-compose.yml` file is already configured in the root directory.

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_secure_password_here
DB_NAME=todo_db

# Database URL (used by Drizzle)
DATABASE_URL=postgresql://postgres:your_secure_password_here@localhost:5432/todo_db
```

**Important**: Replace `your_secure_password_here` with your own secure password. Never commit your actual `.env` file to version control.

### Starting the Database

1. Start the PostgreSQL container:

```bash
docker-compose up -d
```

2. Verify the container is running:

```bash
docker ps
```

3. Stop the database (when needed):

```bash
docker-compose down
```

## 🚀 Getting Started

### Installation

1. Install dependencies:

```bash
npm install
```

2. Generate database migrations (if schema changes):

```bash
npm run db:generate
```

3. Push database schema:

```bash
npm run db:push
```

### Running the Application

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📜 Available Scripts

### Development

- `npm run dev` - Start development server on port 3000

### Database Management

- `npm run db:generate` - Generate migration files from schema changes
- `npm run db:migrate` - Run pending migrations
- `npm run db:push` - Push schema changes directly to database (useful in development)
- `npm run db:pull` - Pull schema from database
- `npm run db:studio` - Open Drizzle Studio (visual database editor)

### Build & Production

- `npm run build` - Build for production
- `npm run serve` - Preview production build locally
- `npm run start` - Start production server

### Code Quality

- `npm run lint` - Run ESLint
- `npm run format` - Run Prettier
- `npm run check` - Format with Prettier and fix with ESLint

### Testing

- `npm run test` - Run tests with Vitest

## 🎯 Key Concepts: TanStack Start

This application demonstrates several important patterns when working with TanStack Start:

### 1. **Server/Client Code Execution**

In TanStack Start, code is executed **both on the server and client** by default. This is crucial for SSR (Server-Side Rendering) and hydration.

### 2. **Explicit Server-Side Code**

When you need code to run **only on the server**, use:

- `createServerFn()` - Creates server-only functions
- Functions with "Server" in the name (e.g., `addTodoServer`, `todoLoaderServerFn`)

Example:

```typescript
const deleteTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.delete(todosSchema).where(eq(todosSchema.id, data.id));
    return { error: false };
  });
```

### 3. **Explicit Client-Only Code**

When you need code to run **only on the client** (e.g., accessing `localStorage`, `window`):

**Option A**: Use `<ClientOnly>` component wrapper:

```typescript
<ClientOnly fallback={<LoadingSpinner />}>
  <ComponentUsingBrowserAPIs />
</ClientOnly>
```

**Option B**: Use `createClientOnlyFn()` for functions:

```typescript
const loadCountFromLS = createClientOnlyFn(() => {
  const countFromLS = localStorage.getItem(LS_COUNT_KEY);
  return countFromLS ? parseInt(countFromLS) : 0;
});
```

### 4. **Type-Safe Server Functions**

Server functions are called from client components using `useServerFn()`:

```typescript
const deleteTodo = useServerFn(deleteTodoServerFn);
// Usage
await deleteTodo({ data: { id: "123" } });
```

### 5. **File-Based Routing**

Routes are automatically generated from the `src/routes` directory structure:

- `src/routes/index.tsx` → `/`
- `src/routes/todos/new/index.tsx` → `/todos/new`
- `src/routes/todos/$id/edit/index.tsx` → `/todos/:id/edit`

### 6. **Data Loading with Loaders**

Routes can pre-load data on the server before rendering:

```typescript
export const Route = createFileRoute("/")({
  component: App,
  loader: () => todosLoaderServerFn(),
});
```

### 7. **Optimistic UI Updates**

The app demonstrates optimistic updates using `startTransition`:

```typescript
startTransition(async () => {
  await toggleTodo({ data: { id, isCompleted: !isCompletedLocal } });
  router.invalidate();
});
```

### 8. **Input Validation**

Server functions use Zod for runtime type checking and validation:

```typescript
.inputValidator(z.object({ id: z.string().min(1), name: z.string().min(1) }))
```

## 🎨 UI Components

This project uses **Shadcn UI** components. To add new components:

```bash
npx shadcn@latest add [component-name]
```

For example:

```bash
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add form
```

## 🔧 Development Tools

### TanStack DevTools

The app includes TanStack DevTools for debugging:

- Router DevTools panel
- Query DevTools (if using TanStack Query)

Access them via the floating button in the bottom-right corner during development.

### Drizzle Studio

Visual database browser and editor:

```bash
npm run db:studio
```

Opens at `https://local.drizzle.studio`

## 📝 Database Schema

The application uses the following database schema:

### `todos` Table

```typescript
{
  id: uuid (primary key)
  name: text (not null)
  isCompleted: boolean (not null)
  createdAt: timestamp (not null, default: now())
  updatedAt: timestamp (not null, auto-updated)
}
```

### `tags` Table

```typescript
{
  id: uuid (primary key)
  name: text (not null, unique)
  color: text (not null, default: '#000000')
  createdAt: timestamp (not null, default: now())
}
```

### `todo_tags` Table (Junction Table)

```typescript
{
  todoId: uuid (foreign key -> todos.id, cascade on delete)
  tagId: uuid (foreign key -> tags.id, cascade on delete)
  createdAt: timestamp (not null, default: now())
}
```

### Relationships

- **Todos ↔ Tags**: Many-to-many relationship via `todo_tags` junction table
- Each todo can have multiple tags
- Each tag can be assigned to multiple todos

## 🚢 Production Build

1. Build the application:

```bash
npm run build
```

2. Start the production server:

```bash
npm run start
```

The built files will be in the `dist` directory:

- `dist/client` - Client-side assets (JavaScript, CSS, images)
- `dist/server` - Server-side bundle

Alternatively, you can preview the production build using Vite:

```bash
npm run serve
```

## 📚 Learn More

- [TanStack Start Documentation](https://tanstack.com/start)
- [TanStack Router Documentation](https://tanstack.com/router)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Shadcn UI Documentation](https://ui.shadcn.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

This project is for educational purposes. Credits to [Web Dev Simplified](https://www.youtube.com/@WebDevSimplified) for teaching the concepts and patterns demonstrated in this application.
