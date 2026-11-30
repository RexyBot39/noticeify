# Noticeify API — Railway / any Docker host
#
# Builds from the repo root because the scanner worker in backend/ loads
# code from scanner/ (Playwright + Chromium).

FROM node:20-bookworm-slim

ENV NODE_ENV=production \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

# Install dependencies first so they cache between deploys
COPY backend/package.json backend/
COPY scanner/package.json scanner/
RUN cd backend && npm install --omit=dev --no-audit --no-fund \
 && cd ../scanner && npm install --omit=dev --no-audit --no-fund \
 && npx playwright install --with-deps chromium \
 && rm -rf /root/.npm /var/lib/apt/lists/*

COPY backend/ backend/
COPY scanner/ scanner/

WORKDIR /app/backend
EXPOSE 3001
# Apply pending migrations, then start the API. Doing it here (not only as a
# Railway pre-deploy step) guarantees the schema exists before the scanner
# worker starts.
CMD ["sh", "-c", "node scripts/migrate.js && exec node app.js"]
