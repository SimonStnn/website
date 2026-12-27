# Simon Stijnen Portfolio

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Environment Variables

Site and author details (name, URL, job title, social links, ...) are hardcoded in `lib/config.ts`. Environment variables, stored in the `.env` file, are only used for private or deployment-specific values. All of them are optional:

- `NEXT_PUBLIC_AUTHOR_PHONE`: Phone number on the resume (hidden when empty)
- `NEXT_PUBLIC_GA_ID`: Google Analytics ID
- `NEXT_PUBLIC_GTM_ID`: Google Tag Manager ID
- `WEBHOOK_URL` and `WEBHOOK_ENABLED`: Request webhook (server-side only)

`NEXT_PUBLIC_*` variables are inlined at build time, so set them where the site is built, not only where it runs.

## Code Formatting

This project uses Prettier with Tailwind CSS class sorting. The configuration ensures consistent code style and automatically sorts Tailwind classes in a logical order.

```bash
# Format all files
npm run format

# Check if files are properly formatted
npm run format:check
```

See the [Linting & Formatting documentation](docs/04-development/08-linting-formatting.md) for more details.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment Options

### Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Deploy with Docker

This project includes Docker configuration for containerized deployment:

```bash
# Run in production mode
docker compose up website -d
```

For detailed information about Docker deployment, see the [Docker documentation](docs/05-deployment/01-docker-guide.md).
