import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators";
import { AuthGuard } from "@/common/guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { ConversationReadService } from "@/modules/chat/conversation_reads.service";
import { MarkReadDto } from "@/modules/chat/dto/conversation_reads.dto";

@ApiTags("Chat")
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller("conversation_reads")
export class ConversationReadsController {
  constructor(private readonly readService: ConversationReadService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: "Mark a chat as read up to a message" })
  markRead(@CurrentUser() user: AuthUser, @Body() dto: MarkReadDto) {
    return this.readService.markRead(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: "My read marks" })
  mine(@CurrentUser() user: AuthUser) {
    return this.readService.getMine(user.id);
  }
}
