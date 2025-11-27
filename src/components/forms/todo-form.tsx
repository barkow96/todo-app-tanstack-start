import { db } from "@/db";
import { todos as todosSchema } from "@/db/schema";
import type { Todo } from "@/types";
import { redirect } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { PlusIcon } from "lucide-react";
import type { FormEvent } from "react";
import { useRef, useState } from "react";
import z from "zod";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { LoadingSwap } from "../ui/loading-swap";

const addTodoServer = createServerFn({ method: "POST" })
  .inputValidator(z.object({ name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db
      .insert(todosSchema)
      .values({ name: data.name, isCompleted: false });

    throw redirect({ to: "/" });
  });

const updateTodoServer = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1), name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.update(todosSchema).set(data).where(eq(todosSchema.id, data.id));

    throw redirect({ to: "/" });
  });

type Props = { todo?: Todo };

export function TodoForm({ todo }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const addTodo = useServerFn(addTodoServer);
  const updateTodo = useServerFn(updateTodoServer);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const name = nameRef.current?.value;

    if (!name) return;

    setIsLoading(true);
    if (todo) await updateTodo({ data: { id: todo.id, name } });
    else await addTodo({ data: { name } });
    setIsLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        autoFocus
        ref={nameRef}
        placeholder="Enter your todo..."
        className="flex-1"
        aria-label="Name"
        defaultValue={todo?.name}
      />

      <Button type="submit" disabled={isLoading} className="cursor-pointer">
        <LoadingSwap isLoading={isLoading} className="flex gap-2 items-center">
          {todo ? (
            "Update"
          ) : (
            <>
              <PlusIcon /> Add
            </>
          )}
        </LoadingSwap>
      </Button>
    </form>
  );
}
