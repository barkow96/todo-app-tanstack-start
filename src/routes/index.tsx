import {
  ActionButton,
  Badge,
  Button,
  Checkbox,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  LocalCountButtonClientOnly,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components";
import { db } from "@/db";
import { todos as todosSchema } from "@/db/schema";
import { todoWithTagsToTodoArrayMapper } from "@/mappers";
import type { Tag, Todo, TodoWithTags } from "@/types";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { EditIcon, ListTodoIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { startTransition, useState } from "react";
import z from "zod";

const deleteTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.delete(todosSchema).where(eq(todosSchema.id, data.id));
    return { error: false };
  });

const toggleTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1), isCompleted: z.boolean() }))
  .handler(async ({ data }) => {
    await db
      .update(todosSchema)
      .set({ isCompleted: data.isCompleted })
      .where(eq(todosSchema.id, data.id));
  });

const todosLoaderServerFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const todosWithTags: TodoWithTags[] = await db.query.todos.findMany({
      with: {
        todoTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    return todoWithTagsToTodoArrayMapper(todosWithTags);
  },
);

export const Route = createFileRoute("/")({
  component: App,
  loader: () => todosLoaderServerFn(),
});

function App() {
  const todos: Todo[] = Route.useLoaderData();

  const completedCount = todos.filter((todo) => todo.isCompleted).length;
  const totalCount = todos.length;

  return (
    <div className="min-h-screen container space-y-8">
      <div className="flex justify-between items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Todo List</h1>

          {totalCount > 0 && (
            <Badge variant="outline">
              {completedCount} of {totalCount} completed
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <LocalCountButtonClientOnly />

          <Button className="flex items-center gap-2" asChild>
            <Link to="/todos/new">
              <PlusIcon /> Add Todo
            </Link>
          </Button>
        </div>
      </div>

      <TodoListTable todos={todos} />
    </div>
  );
}

function TodoListTable({ todos }: { todos: Todo[] }) {
  if (todos.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListTodoIcon />
          </EmptyMedia>

          <EmptyTitle>No Todos</EmptyTitle>

          <EmptyDescription>Try adding a new Todo</EmptyDescription>

          <EmptyContent>
            <Button asChild>
              <Link to="/todos/new">
                <PlusIcon /> Add Todo
              </Link>
            </Button>
          </EmptyContent>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead></TableHead>
          <TableHead>Task</TableHead>
          <TableHead>Created On</TableHead>
          <TableHead className="w-0"></TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {todos.map((todo) => (
          <TodoTableRow key={todo.id} {...todo} />
        ))}
      </TableBody>
    </Table>
  );
}

function TodoTableRow({ id, name, isCompleted, createdAt, tags }: Todo) {
  const router = useRouter();
  const deleteTodo = useServerFn(deleteTodoServerFn);
  const toggleTodo = useServerFn(toggleTodoServerFn);
  const [isCompletedLocal, setIsCompletedLocal] = useState(isCompleted);

  return (
    <TableRow
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("[data-actions]")) return;

        setIsCompletedLocal((prev) => !prev);
        startTransition(async () => {
          await toggleTodo({ data: { id, isCompleted: !isCompletedLocal } });
          router.invalidate();
        });
      }}
    >
      <TableCell>
        <Checkbox checked={isCompletedLocal} />
      </TableCell>

      <TableCell className="flex gap-2 font-medium">
        <p
          className={
            isCompletedLocal ? "line-through text-muted-foreground" : ""
          }
        >
          {name}
        </p>

        {tags.map((tag) => (
          <Badge key={tag.id} className={getTagColorClassname(tag)}>
            {tag.name}
          </Badge>
        ))}
      </TableCell>

      <TableCell className="text-sm text-muted-foreground">
        {formatDate(createdAt)}
      </TableCell>

      <TableCell data-actions>
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link to="/todos/$id/edit" params={{ id }}>
              <EditIcon />
            </Link>
          </Button>

          <ActionButton
            action={async () => {
              const result = await deleteTodo({ data: { id } });
              router.invalidate();
              return result;
            }}
            variant="destructiveGhost"
            size="icon-sm"
          >
            <Trash2Icon />
          </ActionButton>
        </div>
      </TableCell>
    </TableRow>
  );
}

function formatDate(date: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: "short" });
  return formatter.format(date);
}

function getTagColorClassname(tag: Tag) {
  const color = tag.color;

  switch (color) {
    case "#000000":
      return "bg-black";
    case "#FFFFFF":
      return "bg-white";
    case "red":
      return "bg-red-500";
    case "green":
      return "bg-green-500";
    case "blue":
      return "bg-blue-500";
    case "yellow":
      return "bg-yellow-500";
    case "purple":
      return "bg-purple-500";
    case "orange":
      return "bg-orange-500";
    case "pink":
      return "bg-pink-500";
    case "brown":
      return "bg-brown-500";
    case "gray":
      return "bg-gray-500";
    case "black":
      return "bg-black";
    case "white":
      return "bg-white";
    default:
      return "bg-gray-500";
  }
}
