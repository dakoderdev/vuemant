"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, type FocusEvent, type FormEvent, type KeyboardEvent } from "react";

type Props = { editing: boolean; onEditingChange: (editing: boolean) => void };

/** The word "Search" in the header. Opening it runs its underline on to the right, where the text is typed. */
export function HeaderSearch({ editing, onEditingChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const onSearchPage = usePathname() === "/search";
  const params = useSearchParams();
  const query = (onSearchPage && params.get("q")) || "";
  const open = editing || onSearchPage;

  // Follows the address: shows the current search, and empties on other pages.
  useEffect(() => {
    if (inputRef.current) inputRef.current.value = query;
  }, [query, onSearchPage]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const input = inputRef.current;
    if (input?.value.trim()) return;
    // Nothing typed yet, so the button opens the field instead.
    event.preventDefault();
    onEditingChange(true);
    input?.focus();
  }

  function onBlur(event: FocusEvent<HTMLFormElement>) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (!inputRef.current?.value.trim() || onSearchPage) onEditingChange(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Escape" || !inputRef.current) return;
    inputRef.current.value = query;
    inputRef.current.blur();
    onEditingChange(false);
  }

  return (
    <Form
      action="/search"
      role="search"
      onSubmit={onSubmit}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      className="group relative w-fit [--field:calc(100vw/6-4.125rem)]"
    >
      <button type="submit" className="cursor-pointer">
        Search
      </button>
      {/* Focusable only when open; the button can still focus it from code. */}
      <input
        ref={inputRef}
        name="q"
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Search products"
        defaultValue={query}
        tabIndex={open ? 0 : -1}
        onFocus={() => onEditingChange(true)}
        className={`absolute top-0 left-full ml-3 w-(--field) bg-transparent caret-current outline-none ${
          open ? "" : "pointer-events-none opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-0.5 left-0 h-px bg-current transition-[width] duration-500 ease-out motion-reduce:transition-none ${
          open ? "w-[calc(100%+0.75rem+var(--field))]" : "w-0 group-hover:w-full group-focus-within:w-full"
        }`}
      />
    </Form>
  );
}
