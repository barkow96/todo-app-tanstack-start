import { Button, Input, LoadingSwap, MultiSelect } from "@/components";
import { db } from "@/db";
import { todoTags, todos as todosSchema } from "@/db/schema";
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
  .inputValidator(
    z.object({
      name: z.string().min(1),
      tagIds: z.array(z.string().min(1)).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const [newTodo] = await db
      .insert(todosSchema)
      .values({ name: data.name, isCompleted: false })
      .returning({ id: todosSchema.id });

    if (!data.tagIds || data.tagIds.length === 0) {
      throw redirect({ to: "/" });
    }

    await db.insert(todoTags).values(
      data.tagIds.map((tagId) => ({
        todoId: newTodo.id,
        tagId: tagId,
      })),
    );

    throw redirect({ to: "/" });
  });

const updateTodoServerFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      tagIds: z.array(z.string().min(1)).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await db
      .update(todosSchema)
      .set({ name: data.name })
      .where(eq(todosSchema.id, data.id));

    await db.delete(todoTags).where(eq(todoTags.todoId, data.id));

    if (!data.tagIds || data.tagIds.length === 0) {
      throw redirect({ to: "/" });
    }

    await db.insert(todoTags).values(
      data.tagIds.map((tagId) => ({
        todoId: data.id,
        tagId: tagId,
      })),
    );

    throw redirect({ to: "/" });
  });

type Props = { todo?: Todo };

export function TodoForm({ todo }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagNames, setSelectedTagNames] = useState<string[]>(() =>
    (todo?.tags ?? []).map((tag) => tag.name),
  );

  const selectedTagIds: string[] = selectedTagNames
    .map((name) => tags.find((tag) => tag.name === name)?.id)
    .filter((id) => id !== undefined);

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
    if (todo) {
      await updateTodo({ data: { id: todo.id, name, tagIds: selectedTagIds } });
    } else {
      await addTodo({ data: { name, tagIds: selectedTagIds } });
    }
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
          selected={selectedTagNames}
          onChange={setSelectedTagNames}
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
