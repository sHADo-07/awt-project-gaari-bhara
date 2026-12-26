import { DataSource } from "typeorm";
import { dataSourceOptions } from "@/config/database.config";

async function rollback() {
  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    await ds.undoLastMigration();
    console.log("The last migration is rolled back.");
  } finally {
    await ds.destroy();
  }
}

rollback().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
