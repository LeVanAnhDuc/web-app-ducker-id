jest.mock("@/utils/crypto/bcrypt");

// types
import type { AuthenticationService } from "@/modules/authentication/authentication.service";
import type { ResetPasswordBodyDto } from "../../../dtos/requests";
import type { ResetTokenRepository } from "../../../repositories/reset-token.repository";
import type { MagicLinkForgotPasswordRepository } from "../../../repositories/magic-link-forgot-password.repository";
// common
import { UnauthorizedError } from "@/exceptions";
// others
import { hashValue } from "@/utils/crypto/bcrypt";
import {
  AuthExistsGuard,
  MagicLinkValidGuard,
  ResetTokenValidGuard
} from "../../../guards";
import { ForgotPasswordAuditService } from "../../forgot-password-audit";
import { buildUserWithAuth } from "@test/factories/user-with-auth.factory";
import { createLoginHistoryServiceMock } from "@test/mocks/login-history-service.mock";
import { ForgotPasswordService } from "../";

const mockedHash = hashValue as jest.MockedFunction<typeof hashValue>;

const EMAIL = "user@example.com";
const AUTH_ID = "auth-id-123";

const body = (
  over: Partial<ResetPasswordBodyDto> = {}
): ResetPasswordBodyDto => ({
  email: EMAIL,
  resetToken: "a-reset-token",
  newPassword: "Str0ng@New",
  ...over
});

const setup = () => {
  const authService = {
    updatePassword: jest.fn().mockResolvedValue(1)
  } as unknown as jest.Mocked<AuthenticationService>;

  const resetTokenRepo = {
    verify: jest.fn().mockResolvedValue(true),
    clear: jest.fn().mockResolvedValue(undefined)
  } as unknown as jest.Mocked<ResetTokenRepository>;

  const magicLinkRepo = {
    verifyToken: jest.fn().mockResolvedValue(true),
    cleanupAll: jest.fn().mockResolvedValue(undefined)
  } as unknown as jest.Mocked<MagicLinkForgotPasswordRepository>;

  const userService = {
    findByEmailWithAuth: jest.fn().mockResolvedValue(
      buildUserWithAuth({
        auth: { _id: AUTH_ID as never },
        user: { email: EMAIL }
      })
    )
  };

  const historyService = createLoginHistoryServiceMock();

  return {
    authService,
    resetTokenRepo,
    magicLinkRepo,
    userService,
    historyService,
    service: new ForgotPasswordService(
      authService,
      resetTokenRepo,
      magicLinkRepo,
      {} as never,
      {} as never,
      new AuthExistsGuard(userService as never),
      new ResetTokenValidGuard(resetTokenRepo),
      new MagicLinkValidGuard(magicLinkRepo),
      new ForgotPasswordAuditService(historyService)
    )
  };
};

describe("ForgotPasswordService.resetPassword", () => {
  beforeEach(() => mockedHash.mockReturnValue("hashed-new-password"));

  it("stores the hashed password against the right auth record", async () => {
    const { service, authService } = setup();

    const result = await service.resetPassword(body());

    expect(mockedHash).toHaveBeenCalledWith("Str0ng@New");
    expect(authService.updatePassword).toHaveBeenCalledWith(
      AUTH_ID,
      "hashed-new-password"
    );
    expect(result).toEqual({ success: true });
  });

  it("burns the reset token and any magic link so neither can be replayed", async () => {
    const { service, resetTokenRepo, magicLinkRepo } = setup();

    await service.resetPassword(body());

    expect(resetTokenRepo.clear).toHaveBeenCalledWith(EMAIL);
    expect(magicLinkRepo.cleanupAll).toHaveBeenCalledWith(EMAIL);
    expect(magicLinkRepo.verifyToken).not.toHaveBeenCalled();
  });

  it("records the reset in login history", async () => {
    const { service, historyService } = setup();

    await service.resetPassword(body());

    expect(historyService.recordSuccessfulLogin).toHaveBeenCalledWith(
      expect.objectContaining({ usernameAttempted: EMAIL })
    );
  });

  it("rejects an invalid or expired reset token without touching the password", async () => {
    const { service, resetTokenRepo, authService } = setup();
    resetTokenRepo.verify.mockResolvedValue(false);

    await expect(service.resetPassword(body())).rejects.toThrow(
      UnauthorizedError
    );
    expect(authService.updatePassword).not.toHaveBeenCalled();
    expect(resetTokenRepo.clear).not.toHaveBeenCalled();
  });

  it("checks the token before the account is looked up", async () => {
    const { service, resetTokenRepo, userService } = setup();
    resetTokenRepo.verify.mockResolvedValue(false);

    await expect(service.resetPassword(body())).rejects.toThrow(
      UnauthorizedError
    );
    expect(userService.findByEmailWithAuth).not.toHaveBeenCalled();
  });

  it("rejects when the account behind a valid token is gone", async () => {
    const { service, userService, authService } = setup();
    userService.findByEmailWithAuth.mockResolvedValue(null);

    await expect(service.resetPassword(body())).rejects.toThrow(
      UnauthorizedError
    );
    expect(authService.updatePassword).not.toHaveBeenCalled();
  });

  describe("with the magic link's own token", () => {
    const linkBody = () =>
      body({ resetToken: undefined, magicLinkToken: "a-link-token" });

    it("checks the link, not a reset token, and stores the new password", async () => {
      const { service, magicLinkRepo, resetTokenRepo, authService } = setup();

      await service.resetPassword(linkBody());

      expect(magicLinkRepo.verifyToken).toHaveBeenCalledWith(
        EMAIL,
        "a-link-token"
      );
      expect(resetTokenRepo.verify).not.toHaveBeenCalled();
      expect(authService.updatePassword).toHaveBeenCalledWith(
        AUTH_ID,
        "hashed-new-password"
      );
    });

    it("spends the link and any reset token", async () => {
      const { service, magicLinkRepo, resetTokenRepo } = setup();

      await service.resetPassword(linkBody());

      expect(magicLinkRepo.cleanupAll).toHaveBeenCalledWith(EMAIL);
      expect(resetTokenRepo.clear).toHaveBeenCalledWith(EMAIL);
    });

    it("rejects a dead link without touching the password", async () => {
      const { service, magicLinkRepo, authService } = setup();
      magicLinkRepo.verifyToken.mockResolvedValue(false);

      await expect(service.resetPassword(linkBody())).rejects.toMatchObject({
        code: "FORGOT_PASSWORD_MAGIC_LINK_INVALID"
      });
      expect(authService.updatePassword).not.toHaveBeenCalled();
      expect(magicLinkRepo.cleanupAll).not.toHaveBeenCalled();
    });
  });
});
