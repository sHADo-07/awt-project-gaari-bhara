import { ApiProperty } from "@nestjs/swagger";
import { IsNumberString, IsUUID, MaxLength } from "class-validator";

export class MarkReadDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  conversation_id!: string;

  @ApiProperty({ example: "42", description: "id of the last message I saw" })
  @IsNumberString({ no_symbols: true })
  @MaxLength(18)
  last_read_message_id!: string;
}
