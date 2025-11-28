import type { Todo, TodoWithTags } from "@/types";

export const todoWithTagsToTodoMapper = (todoWithTags: TodoWithTags): Todo => {
  return {
    id: todoWithTags.id,
    name: todoWithTags.name,
    isCompleted: todoWithTags.isCompleted,
    createdAt: todoWithTags.createdAt,
    updatedAt: todoWithTags.updatedAt,
    tags: todoWithTags.todoTags.map((todoTag) => todoTag.tag),
  };
};

export const todoWithTagsToTodoArrayMapper = (
  todoWithTags: TodoWithTags[],
): Todo[] => {
  return todoWithTags
    .map(todoWithTagsToTodoMapper)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
};
