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

Owner email notifications prefer Resend over HTTPS, which works on Render's free web service. Copy `.env.example` for local values. On Render, set:

- `RESEND_API_KEY` as the Resend API key
- `RESEND_FROM` optional; defaults to `Clear the House <onboarding@resend.dev>` until the domain is verified
- `NOTIFY_EMAIL_TO=hello@letsclearthehouse.com` (this is also the default if unset)

If `RESEND_API_KEY` is unset, the site falls back to Google Workspace SMTP:

- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=465` (or `587`)
- `SMTP_USER=hello@letsclearthehouse.com`
- `SMTP_PASS` as a Google Workspace app password
- `NOTIFY_EMAIL_FROM` optional; defaults to `SMTP_USER`, then `hello@letsclearthehouse.com`

If neither Resend nor SMTP is configured, the site still saves the submission and logs a warning instead of sending mail. A failed send never fails the visitor's request. Notifications go out for new partner applications, homeowner listings, referrals, partner offers, and partner photo requests.

The owner signs in at `/owner/login`. `GET /api/health` returns 200 when the database is reachable. Migrations run during build and again on startup. Migration `009_remove_sample_data.sql` deletes previously seeded sample listings, offers, and partner applications and leaves real user-entered rows in place.

## Commission

- Guaranteed buyout: 5% of the buyout amount
- Full cleanout: 10% of the cleanout fee
- Estate sale: 10% of the estate company's commission
