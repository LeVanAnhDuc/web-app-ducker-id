// types
import type { MagicLinkForgotPasswordRepository } from "../repositories/magic-link-forgot-password.repository";
// common
import { UnauthorizedError } from "@/exceptions";
// others
import { ERROR_CODES } from "@/constants/error-code";

const invalidMagicLink = (): UnauthorizedError =>
  new UnauthorizedError({
    key: "forgotPassword:errors.invalidMagicLink",
    code: ERROR_CODES.FORGOT_PASSWORD_MAGIC_LINK_INVALID
  });

/**
 * "This email has this live link." Only checks — it never spends the link, so
 * verify can run any number of times; reset clears the link once it has used it.
 */
export class MagicLinkValidGuard {
  constructor(
    private readonly magicLinkRepo: MagicLinkForgotPasswordRepository
  ) {}

  async assert(email: string, token: string): Promise<void> {
    if (!(await this.magicLinkRepo.verifyToken(email, token))) {
      throw invalidMagicLink();
    }
  }

  /** As `assert`, running `onInvalid` (the audit) before it throws. */
  async assertWithAudit(
    email: string,
    token: string,
    onInvalid: () => Promise<void>
  ): Promise<void> {
    if (await this.magicLinkRepo.verifyToken(email, token)) return;

    await onInvalid();
    throw invalidMagicLink();
  }
}
