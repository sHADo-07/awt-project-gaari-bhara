import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity({ name: "conversation_reads" })
export class ConversationRead {
  @PrimaryColumn({ type: "uuid" })
  conversation_id!: string;

  @PrimaryColumn({ type: "uuid" })
  user_id!: string;

  @Column({ type: "bigint", nullable: true })
  last_read_message_id!: string | null;

  @Column({ type: "timestamptz", default: () => "now()" })
  updated_at!: Date;
}
