import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export default function NotFound() {
  return (
    <main className="min-h-svh pb-24">
      <PageHeading title="We can't find that page" />
      <Link
        href="/collections"
        className="mx-6 mt-6 inline-flex min-h-11 items-center pl-1 text-lg underline underline-offset-4 md:mx-8"
      >
        See the collections
      </Link>
    </main>
  );
}
