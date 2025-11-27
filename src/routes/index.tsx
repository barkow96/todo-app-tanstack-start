import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { db } from "@/db";
import type { Todo } from "@/types";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { ListTodoIcon, PlusIcon } from "lucide-react";

const serverTodosLoader = createServerFn({ method: "GET" }).handler(() => {
  const todos = db.query.todos.findMany();
  return todos;
});

export const Route = createFileRoute("/")({
  component: App,
  loader: () => serverTodosLoader(),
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

        <div>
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

  // TODO: Display the list of todos
  return null;
}
