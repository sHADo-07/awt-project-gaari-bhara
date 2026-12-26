import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "conversations" })
export class Conversation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  user_low_id!: string;

  @Column({ type: "uuid" })
  user_high_id!: string;

  @Column({ type: "uuid" })
  post_id!: string;

  @Column({ type: "timestamptz", nullable: true })
  last_message_at!: Date | null;

  @Column({ type: "timestamptz", default: () => "now()" })
  created_at!: Date;
}
