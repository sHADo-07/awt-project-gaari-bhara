/**
 * Demo chats about the demo posts.
 * Owner: Arijit.   Run:  pnpm seed:chats   (after pnpm seed:posts)
 */
import { randomUUID } from "node:crypto";
import { DataSource, EntityManager } from "typeorm";
import { dataSourceOptions } from "@/config/database.config";

type DemoChat = {
  post: string;
  with: string; // email name of the person who writes to the post author
  minutesAgo: number; // time of the last message
  unread: number; // messages the author has not read yet
  messages: [from: "them" | "author", body: string][];
};

const CHATS: DemoChat[] = [
  {
    post: "Honda CB Hornet motorbike daily rent",
    with: "renter1",
    minutesAgo: 25,
    unread: 1,
    messages: [
      ["them", "Hello bhai, is the Hornet free for four days?"],
      ["author", "Yes, it is free. Two helmets come with it."],
      ["them", "Can you do Tk 1,000 per day?"],
      ["author", "Tk 1,100 is my best price."],
      ["them", "Okay, Tk 1,100 works. Can I pick it up at 9 am?"],
    ],
  },
  {
    post: "Toyota Axio, clean and AC ready",
    with: "renter2",
    minutesAgo: 90,
    unread: 2,
    messages: [
      ["them", "Is the AC working well?"],
      ["author", "Yes, serviced last month."],
      ["them", "Good. I sent you a request for five days."],
      ["them", "Can you confirm today?"],
    ],
  },
  {
    post: "Toyota Axio, clean and AC ready",
    with: "renter3",
    minutesAgo: 60 * 26,
    unread: 0,
    messages: [
      ["them", "Can I take the car to Cox's Bazar?"],
      ["author", "Yes, but you pay for the fuel."],
    ],
  },
  {
    post: "Toyota Premio, business trips, with driver",
    with: "renter2",
    minutesAgo: 60 * 5,
    unread: 0,
    messages: [
      ["them", "I need the car for three days of office visits in Gulshan."],
      ["author", "No problem. The driver will call you after I confirm."],
      ["them", "Thank you."],
    ],
  },
  {
    post: "Microbus for family trip to Cox's Bazar",
    with: "owner1",
    minutesAgo: 60 * 3,
    unread: 1,
    messages: [
      ["them", "I have a Noah with a driver. Seven seats, good AC."],
      ["author", "We are eight people. Will it fit?"],
      ["them", "One child can sit in front. I sent you the dates."],
    ],
  },
];

const MINUTE = 60_000;
const GAP = 4 * MINUTE;

async function addChat(db: EntityManager, chat: DemoChat) {
  const [post] = await db.query(
    `SELECT id, author_id FROM posts WHERE title = $1`,
    [chat.post],
  );
  const [other] = await db.query(`SELECT id FROM users WHERE email = $1`, [
    `${chat.with}@gaaribhara.test`,
  ]);
  if (!post || !other) {
    throw new Error(
      `Missing post "${chat.post}" or user ${chat.with}. Run "pnpm seed:posts" first.`,
    );
  }

  const lastTime = Date.now() - chat.minutesAgo * MINUTE;
  const firstTime = lastTime - (chat.messages.length - 1) * GAP;
  const [low, high] = [post.author_id, other.id].sort();
  const [conversation] = await db.query(
    `INSERT INTO conversations (user_low_id, user_high_id, post_id, last_message_at, created_at)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [low, high, post.id, new Date(lastTime), new Date(firstTime)],
  );

  const ids: string[] = [];
  for (const [i, [from, body]] of chat.messages.entries()) {
    const [message] = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, body, client_msg_id, created_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        conversation.id,
        from === "author" ? post.author_id : other.id,
        body,
        randomUUID(),
        new Date(firstTime + i * GAP),
      ],
    );
    ids.push(message.id);
  }

  const markRead = (userId: string, messageId: string | undefined) =>
    db.query(
      `INSERT INTO conversation_reads (conversation_id, user_id, last_read_message_id) VALUES ($1, $2, $3)`,
      [conversation.id, userId, messageId ?? null],
    );
  await markRead(other.id, ids[ids.length - 1]);
  await markRead(post.author_id, ids[ids.length - 1 - chat.unread]);
}

async function main() {
  const ds = await new DataSource(dataSourceOptions).initialize();
  try {
    const [{ count }] = await ds.query(
      `SELECT count(*)::int AS count FROM conversations`,
    );
    if (count > 0) {
      console.log(
        `Chats already exist (${count}). Run "pnpm db:reset" to start over.`,
      );
      return;
    }
    await ds.transaction(async (manager) => {
      for (const chat of CHATS) await addChat(manager, chat);
    });
    console.log(`Seeded ${CHATS.length} demo chats.`);
  } finally {
    await ds.destroy();
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
