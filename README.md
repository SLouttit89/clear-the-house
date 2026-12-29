# Clear the House

Empty the house. Not your wallet.

Clear the House is a Michigan estate cleanout and liquidation marketplace. Homeowners list a property and name specific items of interest, such as designer furniture or rare antiques. Local businesses compete with buyout, estate sale, and cleanout offers, and the owner dashboard tracks founding partners and estimated platform fees.

## Local development

```bash
npm install
npm run dev
```

The app uses Postgres when `DATABASE_URL` is set. Without it, local development stores data in `.pglite/`.
Listing photos and close-up photos are stored in Postgres and served from `/api/photos/[id]`.
The marketplace starts empty. Demo listings, offers, and partner applications are not seeded.

## Render

`render.yaml` defines the web service and Postgres database for `https://letsclearthehouse.com`.

Set these environment variables:

- `DATABASE_URL` from the managed database
- `OWNER_PASSWORD` for the owner dashboard
- `SESSION_SECRET` for signing the owner and visitor cookies
- `NEXT_PUBLIC_SITE_URL=https://letsclearthehouse.com`

The owner signs in at `/owner/login`. `GET /api/health` returns 200 when the database is reachable. Migrations run during build and again on startup. Migration `009_remove_sample_data.sql` deletes previously seeded sample listings, offers, and partner applications and leaves real user-entered rows in place.

## Commission

- Guaranteed buyout: 5% of the buyout amount
- Full cleanout: 10% of the cleanout fee
- Estate sale: 10% of the estate company's commission
