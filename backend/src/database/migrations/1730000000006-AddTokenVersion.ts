import { MigrationInterface, QueryRunner } from "typeorm";

/** Owner: Sadat.  The number that ends all old tokens of a user. */
export class AddTokenVersion1730000000006 implements MigrationInterface {
  name = "AddTokenVersion1730000000006";

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE users ADD COLUMN token_version integer NOT NULL DEFAULT 0`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE users DROP COLUMN token_version`);
  }
}
