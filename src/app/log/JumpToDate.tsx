"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { CalendarIcon } from "@/components/icons";

/** Calendar button that opens the browser's date picker to jump straight to any night. */
export function JumpToDate({ value, max }: { value: string; max: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.showPicker?.()}
        aria-label="Jump to a date"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-dusk text-moonlight hover:bg-dusk-raised"
      >
        <CalendarIcon className="h-4 w-4" />
      </button>
      <input
        ref={input}
        type="date"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        value={value}
        max={max}
        onChange={(e) => e.target.value && router.push(`/log?date=${e.target.value}`)}
      />
    </>
  );
}
