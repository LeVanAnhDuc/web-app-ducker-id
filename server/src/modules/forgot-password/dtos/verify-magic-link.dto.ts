// common
import { ApiProperty } from "@/common/openapi";

/**
 * Plain data: `toVerifyMagicLinkResponseDto` builds an object literal typed as this class.
 * Carries no token: verify only confirms the link is live, and reset takes the
 * link's own token (`magicLinkToken`).
 */
export class VerifyMagicLinkResponseDto {
  @ApiProperty({ type: "boolean", example: true })
  success!: boolean;
}

export const toVerifyMagicLinkResponseDto = (): VerifyMagicLinkResponseDto => ({
  success: true
});
