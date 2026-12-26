/// <reference types="node" />
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Builds the tables and adds all demo data. A seed of a part that is not joined yet is skipped. */
const SEEDERS = join(__dirname, "../database/seeders");

const STEPS = [
  { command: "migration:run" },
  { command: "seeder:run:dev", file: "users.seeder.ts" },
  { command: "seed:posts", file: "seed-demo-posts.ts" },
  { command: "seed:rents", file: "seed-demo-rents.ts" },
  { command: "seed:chats", file: "seed-demo-chats.ts" },
];

for (const { command, file } of STEPS) {
  if (file && !existsSync(join(SEEDERS, file))) {
    console.log(`Skipped ${command}: ${file} is not here yet.`);
    continue;
  }
  try {
    execSync(`pnpm --silent ${command}`, { stdio: "inherit" });
  } catch {
    console.error(`"pnpm ${command}" failed. Read the message above.`);
    process.exit(1);
  }
}
console.log("The database is ready.");
