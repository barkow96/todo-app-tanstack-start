import { Button, Input, LoadingSwap, MultiSelect } from "@/components";
import { db } from "@/db";
import { todos as todosSchema } from "@/db/schema";
import type { Tag, Todo } from "@/types";
import { redirect } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { PlusIcon } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import z from "zod";

const getTagsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const tags = await db.query.tags.findMany();

  return tags;
});

const addTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db
      .insert(todosSchema)
      .values({ name: data.name, isCompleted: false });

    throw redirect({ to: "/" });
  });

const updateTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1), name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.update(todosSchema).set(data).where(eq(todosSchema.id, data.id));

    throw redirect({ to: "/" });
  });

type Props = { todo?: Todo };

export function TodoForm({ todo }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const addTodo = useServerFn(addTodoServerFn);
  const updateTodo = useServerFn(updateTodoServerFn);
  const getTags = useServerFn(getTagsServerFn);

  const tagOptions = tags.map((tag) => ({
    label: tag.name,
    value: tag.name,
  }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const name = nameRef.current?.value;
    if (!name) return;

    setIsLoading(true);
    if (todo) await updateTodo({ data: { id: todo.id, name } });
    else await addTodo({ data: { name } });
    setIsLoading(false);
  }

  useEffect(() => {
    getTags().then((result) => setTags(result));
  }, [getTags]);

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="flex flex-col flex-1 gap-2">
        <Input
          ref={nameRef}
          placeholder="Enter your todo"
          aria-label="Name"
          defaultValue={todo?.name}
          autoFocus
        />

        <MultiSelect
          options={tagOptions}
          selected={selectedTagIds}
          onChange={setSelectedTagIds}
          placeholder="Select tag(s)"
        />
      </div>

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
