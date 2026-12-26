import { DataSource } from "typeorm";
import { dataSourceOptions } from "@/config/database.config";

async function run() {
  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    const done = await ds.runMigrations();
    console.log(
      done.length > 0
        ? `Migrations done: ${done.map((migration) => migration.name).join(", ")}`
        : "The database is already up to date.",
    );
  } finally {
    await ds.destroy();
  }
}

run().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
