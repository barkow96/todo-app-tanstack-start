import { ClientOnly } from "@tanstack/react-router";
import { createClientOnlyFn } from "@tanstack/react-start";
import { Loader2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";

const LS_COUNT_KEY = "count";

export function LocalCountButtonClientOnly() {
  return (
    <ClientOnly
      fallback={
        <LikesButton>
          <Loader2Icon className="animate-spin" />
        </LikesButton>
      }
    >
      <ClientSection />
    </ClientOnly>
  );
}

function ClientSection() {
  const [count, setCount] = useState(loadCountFromLS);

  useEffect(() => {
    localStorage.setItem(LS_COUNT_KEY, count.toString());
  }, [count]);

  return (
    <LikesButton onClick={() => setCount((prev) => prev + 1)}>
      Likes: {count}
    </LikesButton>
  );
}

type LikesButtonProps = {
  children: ReactNode;
  onClick?: () => void;
};

function LikesButton({ children, onClick }: LikesButtonProps) {
  return (
    <Button size="sm" className="h-[36px] cursor-pointer" onClick={onClick}>
      {children}
    </Button>
  );
}

const loadCountFromLS = createClientOnlyFn(() => {
  const countFromLS = localStorage.getItem(LS_COUNT_KEY);
  if (countFromLS) return parseInt(countFromLS);
  return 0;
});
