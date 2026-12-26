import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Role } from "@/common/enums/role.enum";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { CreateConversationDto } from "@/modules/chat/dto/conversation.dto";
import { Conversation } from "@/modules/chat/entities/conversation.entity";
import { PostStatus } from "@/modules/post/posts.constants";
import { PostsService } from "@/modules/post/posts.service";
import { UsersService } from "@/modules/users/users.service";

type Activity = {
  conversation_id: string;
  id: string;
  body: string;
  sender_id: string;
  created_at: Date;
  unread_count: number;
};

@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversations: Repository<Conversation>,
    private readonly dataSource: DataSource,
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
  ) {}

  /** My inbox, newest first. A chat shows up after its first message. */
  async getInbox(userId: string) {
    const conversations = await this.conversations
      .createQueryBuilder("c")
      .where("c.last_message_at IS NOT NULL")
      .andWhere("(c.user_low_id = :userId OR c.user_high_id = :userId)", {
        userId,
      })
      .orderBy("c.last_message_at", "DESC")
      .getMany();
    return this.present(conversations, userId);
  }

  async getOne(userId: string, id: string) {
    const conversation = await this.findMine(userId, id);
    const [result] = await this.present([conversation], userId);
    return result;
  }

  /** Opens the chat between me and the author of a post, or makes a new one. */
  async open(user: AuthUser, dto: CreateConversationDto) {
    const postId = dto.post_id;
    if (user.roles.includes(Role.ADMIN)) {
      throw new BadRequestException("Admins cannot start a chat");
    }
    const post = await this.postsService.findByIdForModules(postId);
    if (!post || post.status === PostStatus.HIDDEN) {
      throw new NotFoundException("Post not found");
    }
    const otherId =
      post.authorId === user.id
        ? await this.findWhoAsked(user.id, dto)
        : post.authorId;

    const [low, high] = [user.id, otherId].sort();
    const pair = { user_low_id: low, user_high_id: high, post_id: postId };
    await this.conversations
      .createQueryBuilder()
      .insert()
      .values(pair)
      .orIgnore()
      .updateEntity(false)
      .execute();

    const conversation = await this.conversations.findOneByOrFail(pair);
    return this.getOne(user.id, conversation.id);
  }

  /** An author writes first only to someone who has a rent request on the post. */
  private async findWhoAsked(authorId: string, dto: CreateConversationDto) {
    if (!dto.user_id || dto.user_id === authorId) {
      throw new BadRequestException("You cannot chat with yourself");
    }
    const rents: unknown[] = await this.dataSource.query(
      `SELECT 1 FROM rents WHERE post_id = $1 AND $2 IN (owner_id, renter_id) LIMIT 1`,
      [dto.post_id, dto.user_id],
    );
    if (rents.length === 0) {
      throw new ForbiddenException("This person did not ask for your post");
    }
    return dto.user_id;
  }

  async findMine(userId: string, id: string) {
    const conversation = await this.conversations.findOne({
      where: [
        { id, user_low_id: userId },
        { id, user_high_id: userId },
      ],
    });
    if (!conversation) throw new NotFoundException("Conversation not found");
    return conversation;
  }

  private async present(conversations: Conversation[], userId: string) {
    const otherId = (c: Conversation) =>
      c.user_low_id === userId ? c.user_high_id : c.user_low_id;

    const [people, posts, activity] = await Promise.all([
      this.usersService.getPublicUsers(conversations.map(otherId)),
      this.postsService.getCards(conversations.map((c) => c.post_id)),
      this.loadActivity(conversations, userId),
    ]);

    return conversations.map((conversation) => {
      const last = activity.get(conversation.id);
      return {
        id: conversation.id,
        post: posts.get(conversation.post_id),
        other: people.get(otherId(conversation)),
        last_message: last
          ? {
              id: last.id,
              body: last.body,
              sender_id: last.sender_id,
              created_at: last.created_at,
            }
          : null,
        unread_count: last?.unread_count ?? 0,
        last_message_at: conversation.last_message_at,
        created_at: conversation.created_at,
      };
    });
  }

  /** The last message and the number of unread messages of each chat. */
  private async loadActivity(conversations: Conversation[], userId: string) {
    const rows: Activity[] = await this.dataSource.query(
      `SELECT DISTINCT ON (m.conversation_id)
              m.conversation_id, m.id, m.body, m.sender_id, m.created_at,
              (SELECT count(*)::int
                 FROM messages unread
                WHERE unread.conversation_id = m.conversation_id
                  AND unread.sender_id <> $2
                  AND unread.id > COALESCE(r.last_read_message_id, 0)) AS unread_count
         FROM messages m
         LEFT JOIN conversation_reads r
                ON r.conversation_id = m.conversation_id AND r.user_id = $2
        WHERE m.conversation_id = ANY($1::uuid[])
        ORDER BY m.conversation_id, m.id DESC`,
      [conversations.map((c) => c.id), userId],
    );
    return new Map(rows.map((row) => [row.conversation_id, row]));
  }
}
