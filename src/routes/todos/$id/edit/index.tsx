import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  TodoForm,
} from "@/components";
import { db } from "@/db";
import { todos as todosSchema } from "@/db/schema";
import { todoWithTagsToTodoMapper } from "@/mappers";
import type { TodoWithTags } from "@/types";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { ArrowLeftIcon } from "lucide-react";
import { z } from "zod";

const todoLoaderServerFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const todoWithTags: TodoWithTags | undefined =
      await db.query.todos.findFirst({
        where: eq(todosSchema.id, data.id),
        with: {
          todoTags: {
            with: {
              tag: true,
            },
          },
        },
      });

    if (!todoWithTags) throw notFound();
    return todoWithTagsToTodoMapper(todoWithTags);
  });

export const Route = createFileRoute("/todos/$id/edit/")({
  component: RouteComponent,
  loader: ({ params }) => todoLoaderServerFn({ data: { id: params.id } }),
});

function RouteComponent() {
  const todo = Route.useLoaderData();

  return (
    <div className="container space-y-2">
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        asChild
      >
        <Link to="/">
          <ArrowLeftIcon /> Todo List
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Todo - {todo.name}</CardTitle>

          <CardDescription>
            Update the details of your todo item
          </CardDescription>
        </CardHeader>

        <CardContent>
          <TodoForm key={todo.updatedAt.toISOString()} todo={todo} />
        </CardContent>
      </Card>
    </div>
  );
}
