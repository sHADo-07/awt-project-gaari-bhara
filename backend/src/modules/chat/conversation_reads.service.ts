import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { ConversationService } from "@/modules/chat/conversation.service";
import { MarkReadDto } from "@/modules/chat/dto/conversation_reads.dto";
import { ConversationRead } from "@/modules/chat/entities/conversation_reads.entity";
import { Message } from "@/modules/chat/entities/messages.entity";

@Injectable()
export class ConversationReadService {
  constructor(
    @InjectRepository(ConversationRead)
    private readonly reads: Repository<ConversationRead>,
    private readonly dataSource: DataSource,
    private readonly conversationService: ConversationService,
  ) {}

  getMine(userId: string) {
    return this.reads.findBy({ user_id: userId });
  }

  /** Saves how far I have read. It never moves back to an older message. */
  async markRead(userId: string, dto: MarkReadDto) {
    const { conversation_id, last_read_message_id } = dto;
    await this.conversationService.findMine(userId, conversation_id);

    const exists = await this.dataSource
      .getRepository(Message)
      .existsBy({ id: last_read_message_id, conversation_id });
    if (!exists) throw new NotFoundException("Message not found in this chat");

    await this.dataSource.query(
      `INSERT INTO conversation_reads (conversation_id, user_id, last_read_message_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (conversation_id, user_id) DO UPDATE
          SET last_read_message_id =
                GREATEST(conversation_reads.last_read_message_id, EXCLUDED.last_read_message_id),
              updated_at = now()`,
      [conversation_id, userId, last_read_message_id],
    );
    return this.reads.findOneByOrFail({ conversation_id, user_id: userId });
  }
}
