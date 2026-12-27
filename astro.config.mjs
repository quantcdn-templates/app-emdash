import node from "@astrojs/node";
import react from "@astrojs/react";
import emdash, { local } from "emdash/astro";
import { sqlite, postgres } from "emdash/db";
import { defineConfig, fontProviders } from "astro/config";

// Database selection. Quant Cloud injects DB_HOST for every environment in an
// application with a managed database, whatever its engine. emdash speaks
// SQLite or PostgreSQL only, so use Postgres when the injected port says so
// and fall back to SQLite on the shared-filesystem-mounted /data volume otherwise.
const usePostgres =
  process.env.DB_HOST && Number(process.env.DB_PORT || 5432) === 5432;

const database = usePostgres
  ? postgres({
      host: process.env.DB_HOST,
      port: 5432,
      database: process.env.DB_DATABASE || "emdash",
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
    })
  : sqlite({ url: `file:${process.env.EMDASH_DB_PATH || "/data/data.db"}` });

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  security: {
    allowedDomains: [{}],
  },
  image: {
    experimentalLayout: "constrained",
  },
  integrations: [
    react(),
    emdash({
      database,
      storage: local({
        directory: process.env.EMDASH_UPLOADS_DIR || "/data/uploads",
        baseUrl: "/_emdash/api/media/file",
      }),
      mediaEndpoint: "/_emdash/api/media/file",
    }),
  ],
  // The blog layout (src/layouts/Base.astro, synced from upstream emdash) renders
  // <Font cssVariable="--font-body"> and "--font-mono": both must be defined here.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Inter",
      cssVariable: "--font-body",
      weights: [400, 500, 600, 700],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "JetBrains Mono",
      cssVariable: "--font-mono",
      weights: [400, 500],
      fallbacks: ["monospace"],
    },
  ],
  devToolbar: { enabled: false },
});
