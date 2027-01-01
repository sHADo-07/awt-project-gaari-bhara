import { DataSource } from "typeorm";

/** PostgreSQL error codes */
export const UNIQUE = "23505";
export const FOREIGN_KEY = "23503";
export const CHECK = "23514";
export const EXCLUSION = "23P01";

export async function expectDbError(promise: Promise<unknown>, code: string, constraint?: string) {
  try {
    await promise;
  } catch (e: any) {
    expect(e.driverError?.code ?? e.code).toBe(code);
    if (constraint) expect(e.driverError?.constraint ?? e.constraint).toBe(constraint);
    return;
  }
  throw new Error(
    `Expected database error ${code}${constraint ? " (" + constraint + ")" : ""} but the query succeeded`,
  );
}

let n = 0;

/** Small helpers that write rows with plain SQL, to test the rules of the database itself. */
export function rowMaker(getDb: () => DataSource) {
  const user = async (role = "RENTER"): Promise<string> => {
    n += 1;
    const rows = await getDb().query(
      `INSERT INTO users (role, full_name, email, phone, password_hash)
       VALUES ($1::user_role, $2, $3, $4, 'x') RETURNING id`,
      [role, `User ${n}`, `row${n}@example.com`, `0181${String(1000000 + n).slice(-7)}`],
    );
    return rows[0].id;
  };

  const post = async (authorId: string, over: Record<string, any> = {}): Promise<string> => {
    const rows = await getDb().query(
      `INSERT INTO posts (author_id, post_type, title, body, category_id, district_id, price_per_day, date_from, date_to)
       VALUES ($1, $2::post_type, $3, 'Body text', 1, 1, $4, $5, $6) RETURNING id`,
      [
        authorId,
        over.type ?? "OFFER",
        over.title ?? "Toyota Noah",
        over.price ?? 500000,
        over.from ?? "2026-12-01",
        over.to ?? "2026-12-31",
      ],
    );
    return rows[0].id;
  };

  const rent = (
    postId: string,
    owner: string,
    renter: string,
    start: string,
    end: string,
    status = "PENDING",
    startedBy?: string,
  ) =>
    getDb().query(
      `INSERT INTO rents (post_id, owner_id, renter_id, started_by, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7::rent_status) RETURNING id`,
      [postId, owner, renter, startedBy ?? renter, start, end, status],
    );

  return { user, post, rent };
}
