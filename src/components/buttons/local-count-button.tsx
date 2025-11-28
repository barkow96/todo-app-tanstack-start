import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";

const LS_COUNT_KEY = "count";

export function LocalCountButton() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(loadCountFromLS());
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_COUNT_KEY, count.toString());
  }, [count]);

  return (
    <Button
      variant="outline"
      size="sm"
      className="h-[36px] cursor-pointer"
      onClick={() => setCount((prev) => prev + 1)}
    >
      Likes: {count}
    </Button>
  );
}

const loadCountFromLS = createClientOnlyFn(() => {
  const countFromLS = localStorage.getItem(LS_COUNT_KEY);
  if (countFromLS) return parseInt(countFromLS);
  return 0;
});
