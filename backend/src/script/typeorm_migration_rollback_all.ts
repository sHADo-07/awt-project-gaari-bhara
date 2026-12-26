import { DataSource } from "typeorm";
import { dataSourceOptions } from "@/config/database.config";

async function rollbackAll() {
  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    for (let i = 0; i < ds.migrations.length; i++) {
      await ds.undoLastMigration();
    }
    console.log("All migrations are rolled back. The database is empty.");
  } finally {
    await ds.destroy();
  }
}

rollbackAll().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
