export type Tag = {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
};

export type Todo = {
  id: string;
  name: string;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  tags: Tag[];
};
