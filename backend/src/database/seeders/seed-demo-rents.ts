/**
 * Demo rents in every status, with history and reviews.
 * Owner: Adila.   Run:  pnpm seed:rents   (after pnpm seed:posts)
 * Dates are relative to today, so the demo never goes stale.
 */
import { DataSource, EntityManager } from "typeorm";
import { todayInDhaka } from "@/common/utilities/dates";
import { dataSourceOptions } from "@/config/database.config";
import { PostRentStatus } from "@/modules/post/posts.constants";
import { RentStatus } from "@/modules/rent/rent.constants";

type Review = [rating: number, comment: string];

type DemoRent = {
  post: string;
  with: string; // email name of the person who is not the author
  from: number; // days from today
  to: number;
  taka: number;
  status: RentStatus;
  renterSays?: Review;
  ownerSays?: Review;
};

const { PENDING, CONFIRMED, ONGOING, ENDED, DECLINED, CANCELLED } = RentStatus;

const RENTS: DemoRent[] = [
  // finished, with reviews
  { post: "Toyota Axio, clean and AC ready", with: "renter1", from: -40, to: -36, taka: 4300, status: ENDED, renterSays: [5, "Car was spotless and Karim answered every message fast. Would rent again."], ownerSays: [5, "Returned on time and clean. Good renter."] },
  { post: "Honda CB Hornet motorbike daily rent", with: "renter3", from: -28, to: -26, taka: 1200, status: ENDED, renterSays: [4, "Bike ran well. Pick up was 20 minutes late but he told me before."], ownerSays: [4, "Friendly, but came back a little late."] },
  { post: "Toyota Noah microbus with driver for tours", with: "renter2", from: -20, to: -17, taka: 9000, status: ENDED, renterSays: [3, "Driver was kind, but the AC was weak on the highway."] },
  { post: "Mitsubishi Pajero SUV for hill trips", with: "renter1", from: -15, to: -13, taka: 12000, status: ENDED, renterSays: [5, "Perfect for Bandarban. The road was hard and the car was fine."], ownerSays: [5, "Careful driver. Welcome any time."] },
  { post: "Nissan Sunny, cheap daily rent", with: "renter1", from: -6, to: -5, taka: 3000, status: ENDED },
  // happening now
  { post: "Honda CB Hornet motorbike daily rent", with: "renter1", from: -1, to: 2, taka: 1100, status: ONGOING },
  { post: "Toyota Premio, business trips, with driver", with: "renter2", from: 2, to: 4, taka: 7000, status: CONFIRMED },
  // waiting for an answer
  { post: "Toyota Axio, clean and AC ready", with: "renter2", from: 5, to: 9, taka: 4200, status: PENDING },
  { post: "Toyota Axio, clean and AC ready", with: "renter3", from: 7, to: 8, taka: 4500, status: PENDING },
  { post: "Microbus for family trip to Cox's Bazar", with: "owner1", from: 12, to: 16, taka: 9500, status: PENDING },
  // did not happen
  { post: "Honda Vezel for wedding decoration", with: "renter3", from: 10, to: 11, taka: 7000, status: DECLINED },
  { post: "Yamaha FZS V3 motorbike for rent", with: "renter2", from: 3, to: 6, taka: 1000, status: CANCELLED },
];

/** The steps a rent went through before it got its status. */
const STEPS: Partial<Record<RentStatus, RentStatus[]>> = {
  [PENDING]: [PENDING],
  [CONFIRMED]: [PENDING, CONFIRMED],
  [ONGOING]: [PENDING, CONFIRMED, ONGOING],
  [ENDED]: [PENDING, CONFIRMED, ONGOING, ENDED],
  [DECLINED]: [PENDING, DECLINED],
  [CANCELLED]: [PENDING, CANCELLED],
};

const NOTES: Partial<Record<RentStatus, string>> = {
  [PENDING]: "Rent requested",
  [CONFIRMED]: "Rent confirm",
  [ONGOING]: "Rent handover",
  [ENDED]: "Rent end",
  [DECLINED]: "The car is in the workshop that week",
  [CANCELLED]: "Plan changed",
};

const day = (offset: number) => new Date(Date.parse(todayInDhaka()) + offset * 86_400_000).toISOString().slice(0, 10);

const at = (offset: number, time: string) => {
  const moment = new Date(`${day(offset)}T${time}:00+06:00`);
  return new Date(Math.min(moment.getTime(), Date.now() - 60_000));
};

async function addRent(db: EntityManager, demo: DemoRent) {
  const [post] = await db.query(
    `SELECT p.id, p.author_id, u.role FROM posts p JOIN users u ON u.id = p.author_id WHERE p.title = $1`,
    [demo.post],
  );
  const [other] = await db.query(`SELECT id FROM users WHERE email = $1`, [`${demo.with}@gaaribhara.test`]);
  if (!post || !other) throw new Error(`Missing post "${demo.post}" or user ${demo.with}. Run "pnpm seed:posts" first.`);

  const authorIsOwner = post.role === "OWNER";
  const owner = authorIsOwner ? post.author_id : other.id;
  const renter = authorIsOwner ? other.id : post.author_id;

  const asked = Math.min(demo.from - 3, -1);
  const when: Partial<Record<RentStatus, Date>> = {
    [PENDING]: at(asked, "19:17"),
    [CONFIRMED]: at(Math.min(asked + 1, 0), "20:30"),
    [ONGOING]: at(demo.from, "09:10"),
    [ENDED]: at(demo.to, "18:40"),
    [DECLINED]: at(0, "08:15"),
    [CANCELLED]: at(0, "08:20"),
  };
  const who: Partial<Record<RentStatus, string>> = {
    [PENDING]: other.id,
    [CONFIRMED]: post.author_id,
    [ONGOING]: owner,
    [ENDED]: renter,
    [DECLINED]: post.author_id,
    [CANCELLED]: other.id,
  };
  const steps = STEPS[demo.status] ?? [];
  const timeOf = (status: RentStatus) => (steps.includes(status) ? when[status] : null);
  const confirmTime = timeOf(CONFIRMED);

  const [rent] = await db.query(
    `INSERT INTO rents (post_id, owner_id, renter_id, started_by, start_date, end_date, agreed_price, status,
                        owner_confirmed_at, renter_confirmed_at, handed_over_at, ended_at, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
    [
      post.id, owner, renter, other.id, day(demo.from), day(demo.to), demo.taka * 100, demo.status,
      other.id === owner ? when[PENDING] : confirmTime, other.id === renter ? when[PENDING] : confirmTime,
      timeOf(ONGOING), timeOf(ENDED), when[PENDING],
    ],
  );

  for (const [i, status] of steps.entries()) {
    await db.query(
      `INSERT INTO rent_status_history (rent_id, old_status, new_status, changed_by, note, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [rent.id, steps[i - 1] ?? null, status, who[status], NOTES[status], when[status]],
    );
  }

  const review = (author: string, subject: string, [rating, comment]: Review) =>
    db.query(
      `INSERT INTO reviews (rent_id, author_id, subject_id, rating, comment, created_at) VALUES ($1, $2, $3, $4, $5, $6)`,
      [rent.id, author, subject, rating, comment, at(demo.to + 1, "10:00")],
    );
  if (demo.renterSays) await review(renter, owner, demo.renterSays);
  if (demo.ownerSays) await review(owner, renter, demo.ownerSays);

  if (demo.status === ONGOING || demo.status === CONFIRMED) {
    const rentStatus = demo.status === ONGOING ? PostRentStatus.ON_RENT : PostRentStatus.BOOKED;
    await db.query(`UPDATE posts SET rent_status = $2 WHERE id = $1`, [post.id, rentStatus]);
  }
}

async function main() {
  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    const [{ count }] = await ds.query(`SELECT count(*)::int AS count FROM rents`);
    if (count > 0) {
      console.log(`Rents already exist (${count}). Run "pnpm db:reset" to start over.`);
      return;
    }
    await ds.transaction(async (manager) => {
      for (const demo of RENTS) await addRent(manager, demo);
    });
    console.log(`Seeded ${RENTS.length} demo rents with history and reviews.`);
  } finally {
    await ds.destroy();
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
