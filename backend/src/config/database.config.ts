import { DataSourceOptions, DefaultNamingStrategy } from "typeorm";
import { snakeCase } from "typeorm/util/StringUtils";
import { env } from "@/config/app.config";

/** fullName in the code is full_name in the database. */
class SnakeNamingStrategy extends DefaultNamingStrategy {
  columnName(propertyName: string, customName: string) {
    return customName || snakeCase(propertyName);
  }
}

export const dataSourceOptions: DataSourceOptions = {
  type: "postgres",
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  entities: [__dirname + "/../modules/**/*.entity.{ts,js}"],
  migrations: [__dirname + "/../database/migrations/*.{ts,js}"],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false, // only migrations change the tables
};
