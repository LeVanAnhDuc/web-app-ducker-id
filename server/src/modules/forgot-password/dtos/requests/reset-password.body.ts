// libs
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches
} from "class-validator";
// common
import { ApiProperty } from "@/common/openapi";
// modules
import {
  FORGOT_PASSWORD_MAGIC_LINK_CONFIG,
  FORGOT_PASSWORD_RESET_TOKEN_CONFIG
} from "@/modules/forgot-password/constants";
// validators
import {
  HasExactlyOne,
  IsAppEmail,
  IsAppPassword
} from "@/validators/decorators";

const RESET_TOKEN_LENGTH = FORGOT_PASSWORD_RESET_TOKEN_CONFIG.TOKEN_LENGTH * 2;
const MAGIC_LINK_TOKEN_LENGTH =
  FORGOT_PASSWORD_MAGIC_LINK_CONFIG.TOKEN_LENGTH * 2;

/**
 * One credential, never both: `resetToken` from OTP verification, or the
 * magic link's own token (verify does not swap it for a reset token).
 */
@HasExactlyOne(["resetToken", "magicLinkToken"], {
  message: "forgotPassword:validation.resetCredentialRequired"
})
export class ResetPasswordBodyDto {
  @ApiProperty({ example: "user@example.com" })
  @IsAppEmail()
  email!: string;

  @ApiProperty({
    description: "From OTP verification. Send this or `magicLinkToken`."
  })
  @Matches(/^[a-f0-9]+$/, {
    message: "forgotPassword:validation.resetTokenInvalid"
  })
  @Length(RESET_TOKEN_LENGTH, RESET_TOKEN_LENGTH, {
    message: "forgotPassword:validation.resetTokenInvalid"
  })
  @IsNotEmpty({ message: "forgotPassword:validation.resetTokenRequired" })
  @IsString({ message: "forgotPassword:validation.resetTokenInvalid" })
  @IsOptional()
  resetToken?: string;

  @ApiProperty({
    description:
      "The `token` of the emailed magic link. Send this or `resetToken`."
  })
  @Matches(/^[a-f0-9]+$/, {
    message: "forgotPassword:validation.tokenInvalid"
  })
  @Length(MAGIC_LINK_TOKEN_LENGTH, MAGIC_LINK_TOKEN_LENGTH, {
    message: "forgotPassword:validation.tokenInvalid"
  })
  @IsNotEmpty({ message: "forgotPassword:validation.tokenRequired" })
  @IsString({ message: "forgotPassword:validation.tokenInvalid" })
  @IsOptional()
  magicLinkToken?: string;

  @IsAppPassword()
  newPassword!: string;
}
