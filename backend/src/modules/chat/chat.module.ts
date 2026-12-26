import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConversationController } from "@/modules/chat/conversation.controller";
import { ConversationService } from "@/modules/chat/conversation.service";
import { ConversationReadsController } from "@/modules/chat/conversation_reads.controller";
import { ConversationReadService } from "@/modules/chat/conversation_reads.service";
import { Conversation } from "@/modules/chat/entities/conversation.entity";
import { ConversationRead } from "@/modules/chat/entities/conversation_reads.entity";
import { Message } from "@/modules/chat/entities/messages.entity";
import { MessageController } from "@/modules/chat/message.controller";
import { MessageService } from "@/modules/chat/message.service";
import { PostsModule } from "@/modules/post/posts.module";
import { UsersModule } from "@/modules/users/users.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Conversation, Message, ConversationRead]),
    PostsModule,
    UsersModule,
  ],
  controllers: [
    ConversationController,
    MessageController,
    ConversationReadsController,
  ],
  providers: [ConversationService, MessageService, ConversationReadService],
})
export class ChatModule {}
