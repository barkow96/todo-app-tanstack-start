import { db } from "@/db";
import { todos } from "@/db/schema";
import { redirect } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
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
    await db.insert(todos).values({ name: data.name, isCompleted: false });

    throw redirect({ to: "/" });
  });

export function TodoForm() {
  const nameRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const addTodo = useServerFn(addTodoServer);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const name = nameRef.current?.value;

    if (!name) return;

    setIsLoading(true);
    await addTodo({ data: { name } });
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
      />

      <Button type="submit" disabled={isLoading} className="cursor-pointer">
        <LoadingSwap isLoading={isLoading} className="flex gap-2 items-center">
          <PlusIcon /> Add
        </LoadingSwap>
      </Button>
    </form>
  );
}
