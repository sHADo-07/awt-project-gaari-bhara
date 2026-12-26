import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from "class-validator";
import { MAX_PRICE_PER_DAY_POISHA } from "@/modules/post/posts.constants";
import { IsCalendarDate } from "@/modules/post/utils/calendar-date";

export class CreateRentDto {
  @ApiProperty({ format: "uuid", description: "Post to rent" })
  @IsUUID()
  post_id!: string;

  @ApiProperty({ example: "2026-12-01" })
  @IsCalendarDate()
  start_date!: string;

  @ApiProperty({ example: "2026-12-05" })
  @IsCalendarDate()
  end_date!: string;

  @ApiPropertyOptional({ description: "Agreed price per day in poisha (1 taka = 100 poisha)", example: 450000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE_PER_DAY_POISHA)
  agreed_price?: number;
}

export class RentActionDto {
  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
