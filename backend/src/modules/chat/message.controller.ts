import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators";
import { AuthGuard } from "@/common/guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import {
  CreateMessageDto,
  ListMessagesQueryDto,
  UpdateMessageDto,
} from "@/modules/chat/dto/message.dto";
import { MessageService } from "@/modules/chat/message.service";

@ApiTags("Chat")
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller("messages")
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  @ApiOperation({ summary: "Send a message" })
  send(@CurrentUser() user: AuthUser, @Body() dto: CreateMessageDto) {
    return this.messageService.send(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: "Messages of one of my chats, oldest first" })
  list(@CurrentUser() user: AuthUser, @Query() query: ListMessagesQueryDto) {
    return this.messageService.list(user.id, query);
  }

  @Get(":id")
  @ApiOperation({ summary: "One message of my chat" })
  one(@CurrentUser() user: AuthUser, @Param("id", ParseIntPipe) id: number) {
    return this.messageService.getOne(user.id, String(id));
  }

  @Patch(":id")
  @ApiOperation({ summary: "Edit my own message" })
  edit(
    @CurrentUser() user: AuthUser,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateMessageDto,
  ) {
    return this.messageService.edit(user.id, String(id), dto.body);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete my own message" })
  remove(@CurrentUser() user: AuthUser, @Param("id", ParseIntPipe) id: number) {
    return this.messageService.remove(user.id, String(id));
  }
}
