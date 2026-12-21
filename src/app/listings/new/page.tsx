import { ListingForm } from "@/components/ListingForm";

export default function NewListingPage() {
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="page-intro">
        <p className="eyebrow">Homeowners</p>
        <h1 className="m-0 text-4xl">List a property</h1>
        <p className="m-0 text-[var(--muted)]">
          Tell local businesses what is in the house, including designer furniture, rare antiques, and other items of interest.
        </p>
      </div>
      <ListingForm />
    </div>
  );
}
