import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";
import { trim } from "@/common/validations/transforms";

const MAX_MESSAGE_LENGTH = 2000;

export class CreateMessageDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  conversation_id!: string;

  @ApiProperty({
    example: "Is the car free on Friday?",
    maxLength: MAX_MESSAGE_LENGTH,
  })
  @Transform(({ value }) => trim(value))
  @IsString()
  @IsNotEmpty({ message: "body cannot be empty" })
  @MaxLength(MAX_MESSAGE_LENGTH)
  body!: string;

  @ApiPropertyOptional({
    format: "uuid",
    description: "Made by the browser, so a message sent twice is saved once",
  })
  @IsOptional()
  @IsUUID()
  client_msg_id?: string;
}

export class UpdateMessageDto {
  @ApiProperty({ example: "Hi", maxLength: MAX_MESSAGE_LENGTH })
  @Transform(({ value }) => trim(value))
  @IsString()
  @IsNotEmpty({ message: "body cannot be empty" })
  @MaxLength(MAX_MESSAGE_LENGTH)
  body!: string;
}

export class ListMessagesQueryDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  conversation_id!: string;

  @ApiPropertyOptional({
    example: "42",
    description: "Only messages newer than this message id",
  })
  @IsOptional()
  @IsNumberString({ no_symbols: true })
  @MaxLength(18)
  after?: string;

  @ApiPropertyOptional({
    example: "42",
    description: "Only messages older than this message id",
  })
  @IsOptional()
  @IsNumberString({ no_symbols: true })
  @MaxLength(18)
  before?: string;
}
