import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsUUID } from "class-validator";

export class CreateConversationDto {
  @ApiProperty({
    format: "uuid",
    description: "The post to talk about. The other person is its author.",
  })
  @IsUUID()
  post_id!: string;

  @ApiPropertyOptional({
    format: "uuid",
    description: "Only for the author: someone who asked to rent on this post",
  })
  @IsOptional()
  @IsUUID()
  user_id?: string;
}
