import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { db } from '@/db'

const serverTodosLoader = createServerFn({ method: 'GET' }).handler(() => {
  const todos = db.query.todos.findMany()
  return todos
})

export const Route = createFileRoute('/')({
  component: App,
  loader: () => serverTodosLoader(),
})

function App() {
  const todos = Route.useLoaderData()

  return <div>{todos.map((todo) => todo.name).join(', ')}!</div>
}
