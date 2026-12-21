import { CATEGORIES } from "@/lib/types";

export function ListingFilters({
  cities,
  query,
  city,
  category,
}: {
  cities: string[];
  query: string;
  city: string;
  category: string;
}) {
  return (
    <form className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]" method="get" action="/listings">
      <label className="field">
        <span>Search</span>
        <input name="q" defaultValue={query} maxLength={80} placeholder="Title, description, or named piece" />
      </label>
      <label className="field">
        <span>City or area</span>
        <select name="city" defaultValue={city}>
          <option value="">All cities</option>
          {cities.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Category</span>
        <select name="category" defaultValue={category}>
          <option value="">All categories</option>
          {CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-2">
        <button className="btn btn-primary w-full lg:w-auto" type="submit">
          Filter
        </button>
      </div>
    </form>
  );
}
