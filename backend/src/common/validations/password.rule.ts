import { applyDecorators } from "@nestjs/common";
import { IsByteLength, IsNotIn, IsString, Matches } from "class-validator";

const COMMON_PASSWORDS = [
  "password1",
  "Password1",
  "password12",
  "password123",
  "Password123",
  "passw0rd",
  "Passw0rd",
  "qwerty12",
  "qwerty123",
  "Qwerty123",
  "abcd1234",
  "Abcd1234",
  "abc12345",
  "1234abcd",
  "12345678a",
  "a12345678",
  "admin123",
  "Admin123",
  "iloveyou1",
  "welcome1",
  "bangladesh1",
  "Bangladesh1",
];

/** The one rule for a new password. Register and change password both use it. */
export function IsNewPassword() {
  return applyDecorators(
    IsString(),
    Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,64}$/, {
      message: "$property must be 8 to 64 characters with at least one letter and one number",
    }),
    IsNotIn(COMMON_PASSWORDS, {
      message: "$property is too common. Please choose another one",
    }),
    // bcrypt reads only the first 72 bytes, and a Bangla letter is 3 bytes.
    IsByteLength(0, 72, { message: "$property is too long" }),
  );
}
