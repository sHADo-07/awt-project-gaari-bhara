import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "messages" })
export class Message {
  /** A number that only goes up, so messages can be sorted by it. */
  @PrimaryGeneratedColumn({ type: "bigint" })
  id!: string;

  @Column({ type: "uuid" })
  conversation_id!: string;

  @Column({ type: "uuid" })
  sender_id!: string;

  @Column({ type: "text" })
  body!: string;

  /** Made by the browser. The same message sent twice is saved once. */
  @Column({ type: "uuid" })
  client_msg_id!: string;

  @Column({ type: "timestamptz", default: () => "now()" })
  created_at!: Date;
}
