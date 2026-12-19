"use client";

import { useEffect } from "react";
import { PageHeading } from "@/components/page-heading";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <main className="min-h-svh pb-24">
      <PageHeading title="This page didn't load" description="Something went wrong on our side." />
      <button
        type="button"
        onClick={() => retry()}
        className="mx-6 mt-6 min-h-11 cursor-pointer pl-1 text-lg underline underline-offset-4 md:mx-8"
      >
        Try again
      </button>
    </main>
  );
}
