// types
import type { ForgotPasswordMagicLinkVerifyBodyDto } from "../../dtos/requests";
import type { VerifyMagicLinkResponseDto } from "../../dtos";
import type { AuthExistsGuard, MagicLinkValidGuard } from "../../guards";
import type { ForgotPasswordAuditService } from "../../services/forgot-password-audit";
// dtos
import { toVerifyMagicLinkResponseDto } from "../../dtos";

/**
 * Read-only: the reset page calls this on load, and a page load can repeat
 * (StrictMode, reload, a second tab, a mail scanner), so verify never spends
 * the link — `resetPassword` does. The token is checked before the account is
 * looked up, so an unknown email answers exactly like a wrong token.
 */
export const verifyLink = async (
  deps: {
    magicLinkValidGuard: MagicLinkValidGuard;
    authExistsGuard: AuthExistsGuard;
    audit: ForgotPasswordAuditService;
  },
  body: ForgotPasswordMagicLinkVerifyBodyDto
): Promise<VerifyMagicLinkResponseDto> => {
  const { email, token } = body;

  await deps.magicLinkValidGuard.assertWithAudit(email, token, async () => {
    const account = await deps.authExistsGuard.tryFind(email);
    if (account) {
      deps.audit.recordInvalidMagicLink({ email, auth: account.auth });
    }
  });

  return toVerifyMagicLinkResponseDto();
};
