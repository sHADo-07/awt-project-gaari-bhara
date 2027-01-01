/**
 * Demo users: one admin, three owners and three renters.
 * Owner: Sadat.   Run:  pnpm seed:users   (after pnpm migration:run)
 */
import * as bcrypt from "bcryptjs";
import { DataSource } from "typeorm";
import { Role } from "@/common/enums/role.enum";
import { env } from "@/config/app.config";
import { dataSourceOptions } from "@/config/database.config";
import { User } from "@/modules/users/entities/user.entity";

const DEMO_PASSWORD = "Demo@12345";

const DEMO_USERS = [
  {
    role: Role.ADMIN,
    fullName: "Admin Gaari",
    email: "admin@gaaribhara.test",
    phone: "01711000001",
  },
  {
    role: Role.OWNER,
    fullName: "Karim Owner",
    email: "owner1@gaaribhara.test",
    phone: "01711000011",
  },
  {
    role: Role.OWNER,
    fullName: "Salma Owner",
    email: "owner2@gaaribhara.test",
    phone: "01711000012",
  },
  {
    role: Role.OWNER,
    fullName: "Jamal Owner",
    email: "owner3@gaaribhara.test",
    phone: "01711000013",
  },
  {
    role: Role.RENTER,
    fullName: "Rahim Renter",
    email: "renter1@gaaribhara.test",
    phone: "01711000021",
  },
  {
    role: Role.RENTER,
    fullName: "Nusrat Renter",
    email: "renter2@gaaribhara.test",
    phone: "01711000022",
  },
  {
    role: Role.RENTER,
    fullName: "Tanvir Renter",
    email: "renter3@gaaribhara.test",
    phone: "01711000023",
  },
];

async function seed() {
  // Everybody can read this password on GitHub, so these users must never be in production.
  if (env.NODE_ENV === "production") throw new Error("Demo users are not allowed in production.");

  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    const users = ds.getRepository(User);
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
    let added = 0;
    for (const demo of DEMO_USERS) {
      if (await users.existsBy({ email: demo.email })) continue;
      await users.save(users.create({ ...demo, passwordHash }));
      added += 1;
    }
    console.log(`Seeded ${added} demo users. Their password is ${DEMO_PASSWORD}`);
  } finally {
    await ds.destroy();
  }
}

seed().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
