import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { initializeOnly } from "../lib/db";

async function main() {
  await initializeOnly();
  console.log("Postgres database schema has been initialized.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
