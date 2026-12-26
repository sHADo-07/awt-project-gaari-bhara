import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators";
import { AuthGuard } from "@/common/guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { ConversationService } from "@/modules/chat/conversation.service";
import { CreateConversationDto } from "@/modules/chat/dto/conversation.dto";

@ApiTags("Chat")
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller("conversations")
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: "Open my chat with the author of a post (made if it is new)",
  })
  open(@CurrentUser() user: AuthUser, @Body() dto: CreateConversationDto) {
    return this.conversationService.open(user, dto);
  }

  @Get()
  @ApiOperation({
    summary: "My inbox: name, post, last message and unread count of each chat",
  })
  inbox(@CurrentUser() user: AuthUser) {
    return this.conversationService.getInbox(user.id);
  }

  @Get(":id")
  @ApiOperation({ summary: "One of my chats" })
  one(@CurrentUser() user: AuthUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.conversationService.getOne(user.id, id);
  }
}
