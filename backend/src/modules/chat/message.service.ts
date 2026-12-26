import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { randomUUID } from "node:crypto";
import { DataSource, LessThan, MoreThan, Repository } from "typeorm";
import { ConversationService } from "@/modules/chat/conversation.service";
import {
  CreateMessageDto,
  ListMessagesQueryDto,
} from "@/modules/chat/dto/message.dto";
import { Conversation } from "@/modules/chat/entities/conversation.entity";
import { Message } from "@/modules/chat/entities/messages.entity";

const PAGE_SIZE = 100;

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messages: Repository<Message>,
    private readonly dataSource: DataSource,
    private readonly conversationService: ConversationService,
  ) {}

  /** Oldest first. "after" gives the new ones (polling), "before" gives the older ones. */
  async list(userId: string, query: ListMessagesQueryDto) {
    const { conversation_id, after, before } = query;
    await this.conversationService.findMine(userId, conversation_id);

    if (after) {
      return this.messages.find({
        where: { conversation_id, id: MoreThan(after) },
        order: { id: "ASC" },
        take: PAGE_SIZE,
      });
    }
    const latest = await this.messages.find({
      where: { conversation_id, ...(before ? { id: LessThan(before) } : {}) },
      order: { id: "DESC" },
      take: PAGE_SIZE,
    });
    return latest.reverse();
  }

  async getOne(userId: string, id: string) {
    const message = await this.messages.findOneBy({ id });
    if (!message) throw new NotFoundException("Message not found");
    await this.conversationService.findMine(userId, message.conversation_id);
    return message;
  }

  async send(userId: string, dto: CreateMessageDto) {
    await this.conversationService.findMine(userId, dto.conversation_id);
    const client_msg_id = dto.client_msg_id ?? randomUUID();

    return this.dataSource.transaction(async (manager) => {
      const messages = manager.getRepository(Message);
      const inserted = await messages
        .createQueryBuilder()
        .insert()
        .values({
          conversation_id: dto.conversation_id,
          sender_id: userId,
          body: dto.body,
          client_msg_id,
        })
        .orIgnore()
        .execute();

      const message = await messages.findOneByOrFail({
        sender_id: userId,
        client_msg_id,
      });
      const isNew = inserted.raw.length > 0;
      if (isNew) {
        await manager.update(Conversation, dto.conversation_id, {
          last_message_at: message.created_at,
        });
      }
      return message;
    });
  }

  async edit(userId: string, id: string, body: string) {
    const message = await this.findOwn(userId, id);
    message.body = body;
    return this.messages.save(message);
  }

  async remove(userId: string, id: string) {
    const message = await this.findOwn(userId, id);
    const { conversation_id } = message;

    await this.dataSource.transaction(async (manager) => {
      // Read marks point to a message, so move them to the one before it.
      await manager.query(
        `UPDATE conversation_reads
            SET last_read_message_id =
                (SELECT max(id) FROM messages WHERE conversation_id = $1 AND id < $2)
          WHERE conversation_id = $1 AND last_read_message_id = $2`,
        [conversation_id, id],
      );
      await manager.delete(Message, id);
      await manager.query(
        `UPDATE conversations
            SET last_message_at =
                (SELECT max(created_at) FROM messages WHERE conversation_id = $1)
          WHERE id = $1`,
        [conversation_id],
      );
    });
    return { message: "Message deleted" };
  }

  private async findOwn(userId: string, id: string) {
    const message = await this.getOne(userId, id);
    if (message.sender_id !== userId) {
      throw new ForbiddenException("You can only change your own messages");
    }
    return message;
  }
}
