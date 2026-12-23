# syntax=docker.io/docker/dockerfile:1

FROM node:24-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
# The builder stage uses the apk-installed Chromium (PUPPETEER_EXECUTABLE_PATH),
# so skip puppeteer's own browser download during install
ENV PUPPETEER_SKIP_DOWNLOAD=true
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
# Chromium + fonts for build-time PDF generation (discarded from final image)
RUN apk add --no-cache chromium font-noto
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle at build time. .env is not
# part of the build context (.dockerignore), so they are passed as build args instead
# (docker-compose.yml forwards them from the shell or .env). Empty = default from lib/config.ts.
ARG NEXT_PUBLIC_SITE_NAME
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SITE_DESCRIPTION
ARG NEXT_PUBLIC_RECRUITER_SUMMARY
ARG NEXT_PUBLIC_AUTHOR_NAME
ARG NEXT_PUBLIC_AUTHOR_EMAIL
ARG NEXT_PUBLIC_AUTHOR_PHONE
ARG NEXT_PUBLIC_AUTHOR_CITY
ARG NEXT_PUBLIC_AUTHOR_COUNTRY
ARG NEXT_PUBLIC_AUTHOR_JOB_TITLE
ARG NEXT_PUBLIC_AUTHOR_WORKS_FOR
ARG NEXT_PUBLIC_AUTHOR_WORKS_FOR_URL
ARG NEXT_PUBLIC_AUTHOR_ALUMNI_OF
ARG NEXT_PUBLIC_AUTHOR_ALUMNI_OF_URL
ARG NEXT_PUBLIC_AUTHOR_CREDENTIAL
ARG NEXT_PUBLIC_GITHUB_URL
ARG NEXT_PUBLIC_LINKEDIN_URL
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_GTM_ID
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_SITE_DESCRIPTION=$NEXT_PUBLIC_SITE_DESCRIPTION \
    NEXT_PUBLIC_RECRUITER_SUMMARY=$NEXT_PUBLIC_RECRUITER_SUMMARY \
    NEXT_PUBLIC_AUTHOR_NAME=$NEXT_PUBLIC_AUTHOR_NAME \
    NEXT_PUBLIC_AUTHOR_EMAIL=$NEXT_PUBLIC_AUTHOR_EMAIL \
    NEXT_PUBLIC_AUTHOR_PHONE=$NEXT_PUBLIC_AUTHOR_PHONE \
    NEXT_PUBLIC_AUTHOR_CITY=$NEXT_PUBLIC_AUTHOR_CITY \
    NEXT_PUBLIC_AUTHOR_COUNTRY=$NEXT_PUBLIC_AUTHOR_COUNTRY \
    NEXT_PUBLIC_AUTHOR_JOB_TITLE=$NEXT_PUBLIC_AUTHOR_JOB_TITLE \
    NEXT_PUBLIC_AUTHOR_WORKS_FOR=$NEXT_PUBLIC_AUTHOR_WORKS_FOR \
    NEXT_PUBLIC_AUTHOR_WORKS_FOR_URL=$NEXT_PUBLIC_AUTHOR_WORKS_FOR_URL \
    NEXT_PUBLIC_AUTHOR_ALUMNI_OF=$NEXT_PUBLIC_AUTHOR_ALUMNI_OF \
    NEXT_PUBLIC_AUTHOR_ALUMNI_OF_URL=$NEXT_PUBLIC_AUTHOR_ALUMNI_OF_URL \
    NEXT_PUBLIC_AUTHOR_CREDENTIAL=$NEXT_PUBLIC_AUTHOR_CREDENTIAL \
    NEXT_PUBLIC_GITHUB_URL=$NEXT_PUBLIC_GITHUB_URL \
    NEXT_PUBLIC_LINKEDIN_URL=$NEXT_PUBLIC_LINKEDIN_URL \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_GTM_ID=$NEXT_PUBLIC_GTM_ID

ENV NODE_ENV=production

RUN \
  if [ -f yarn.lock ]; then yarn run build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

RUN apk add --no-cache wget

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Health check to verify the application is running correctly
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --spider http://localhost:3000/ || exit 1

# Run the Next.js application
CMD ["node", "server.js"]
