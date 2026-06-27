# Carbon Link

Private URL shortener with an admin-only creator and analytics dashboard.

The app is prepared for Cloudflare Workers with OpenNext and Cloudflare D1.

## Getting Started

Install dependencies and run the development server:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Local admin password is stored in `.dev.vars`:

```sh
ADMIN_PASSWORD=20279165
APP_ORIGIN=http://localhost:3000
```

## Cloudflare Deploy

1. Create a D1 database:

```sh
npx wrangler d1 create carbon-link-db
```

2. Copy the returned `database_id` into `wrangler.jsonc`.

3. Apply the D1 schema:

```sh
npm run d1:migrate:remote
```

```

If OpenNext fails on native Windows because of Yarn PnP or filesystem access above the project folder, run the Cloudflare build commands from WSL or in Cloudflare's build environment.
