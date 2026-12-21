import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[rgba(255,250,242,0.55)] px-4 py-8 text-sm text-[var(--muted)] sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 font-semibold text-[var(--forest)]">Clear the House · Empty the house. Not your wallet.</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/refer" className="font-semibold text-[var(--forest)] no-underline">
            Refer a home
          </Link>
          <Link href="/listings/mine" className="font-semibold text-[var(--forest)] no-underline">
            My listings
          </Link>
          <span>Michigan homeowners, estate sale companies, auction houses, and cleanout crews.</span>
        </div>
      </div>
    </footer>
  );
}
