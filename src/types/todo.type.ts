import type { Tag } from "@/types";

export type Todo = {
  id: string;
  name: string;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  tags: Tag[];
};

export type TodoWithTags = Omit<Todo, "tags"> & {
  todoTags: { createdAt: Date; todoId: string; tagId: string; tag: Tag }[];
};
