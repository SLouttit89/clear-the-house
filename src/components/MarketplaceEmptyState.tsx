import Link from "next/link";
import { HouseArt } from "@/components/HouseArt";

export function MarketplaceEmptyState({
  title = "The marketplace is ready for the first real listing",
  body = "Homeowners can list a house in one upload. Local estate sale companies, auction houses, dealers, and cleanout crews can apply as founding partners and compete with offers.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <div className="card overflow-hidden md:grid md:grid-cols-[minmax(16rem,0.9fr)_1.1fr]">
      <HouseArt label="Ready for Michigan homeowners and local partners" />
      <div className="grid content-center gap-4 p-5 sm:p-6">
        <div className="page-intro">
          <p className="eyebrow">Now open</p>
          <h2 className="m-0 text-3xl">{title}</h2>
          <p className="m-0 max-w-2xl text-[var(--muted)]">{body}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/listings/new" className="btn btn-primary">
            List a property
          </Link>
          <Link href="/partners" className="btn btn-secondary">
            Join as a partner
          </Link>
        </div>
      </div>
    </div>
  );
}
