export function IncentiveSections() {
  return (
    <div className="grid gap-6">
      <section className="grid gap-4">
        <div className="page-intro">
          <p className="eyebrow">For homeowners</p>
          <h2 className="m-0 text-3xl">One upload. Clear numbers. Local pros.</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <article className="card p-4">
            <h3 className="mt-0 text-xl">One photo upload</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              Share the house once instead of making six stressful phone calls to companies that still need to come see it.
            </p>
          </article>
          <article className="card p-4">
            <h3 className="mt-0 text-xl">Plain-English net comparisons</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              See a fast cash buyout, an estate sale payout, and a full cleanout fee side by side before you choose.
            </p>
          </article>
          <article className="card p-4">
            <h3 className="mt-0 text-xl">Vetted local Michigan pros</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              Offers come from approved local businesses, not a national call center passing your address around.
            </p>
          </article>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="page-intro">
          <p className="eyebrow">For businesses</p>
          <h2 className="m-0 text-3xl">Founding partner incentives</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <article className="card p-4">
            <h3 className="mt-0 text-xl">No wasted walkthroughs</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              Room photos, named standout pieces, city, and timeline are upfront, so the first visit is for the real job.
            </p>
          </article>
          <article className="card p-4">
            <h3 className="mt-0 text-xl">$0 upfront, $0 for dead leads</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              Commission is due only when a job is won and completed. Looking and bidding cost nothing.
            </p>
          </article>
          <article className="card p-4">
            <h3 className="mt-0 text-xl">Right-fit jobs, not price wars</h3>
            <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
              Buyouts, estate sales, and cleanouts compete in their own lane. One house often needs both a sale and a cleanout.
            </p>
          </article>
        </div>
        <article className="card p-5">
          <p className="eyebrow">Founding Partner perks</p>
          <h3 className="mt-1 mb-3 text-2xl">Badge, first dibs, and two jobs at 0%</h3>
          <ul className="mb-0 grid gap-2 pl-5">
            <li>A Founding Partner badge on the profile and on offers.</li>
            <li>First dibs for 48 hours on new listings in the Michigan counties they serve.</li>
            <li>The first 2 completed jobs at 0% platform commission.</li>
          </ul>
        </article>
      </section>
    </div>
  );
}
