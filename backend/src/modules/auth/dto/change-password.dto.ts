import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";
import { IsNewPassword } from "@/common/validations/password.rule";

export class ChangePasswordDto {
  @ApiProperty({ example: "Demo@12345" })
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  currentPassword!: string;

  @ApiProperty({ example: "NewSecret5678" })
  @IsNewPassword()
  newPassword!: string;
}
