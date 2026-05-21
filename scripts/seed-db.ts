import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { seedDatabase } from "../lib/db";

async function main() {
  const result = await seedDatabase();

  if (result.skipped) {
    console.log("Seed skipped: products already exist.");
    return;
  }

  console.log(`Seed complete: inserted ${result.inserted} products.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
