// types
import type {
  ForgotPasswordMagicLinkSendBodyDto,
  ForgotPasswordMagicLinkVerifyBodyDto
} from "../../../dtos/requests";
import type { MagicLinkForgotPasswordRepository } from "../../../repositories/magic-link-forgot-password.repository";
// common
import { BadRequestError } from "@/exceptions";
// others
import { EmailType } from "@/types/services/email";
import {
  AuthExistsGuard,
  MagicLinkCooldownGuard,
  MagicLinkResendLimitGuard,
  MagicLinkValidGuard
} from "../../../guards";
import { ForgotPasswordAuditService } from "../../../services/forgot-password-audit";
import { buildUserWithAuth } from "@test/factories/user-with-auth.factory";
import { createEmailDispatcherMock } from "@test/mocks/email-dispatcher.mock";
import { createLoginHistoryServiceMock } from "@test/mocks/login-history-service.mock";
import { MagicLinkForgotPasswordStrategy } from "../";

const EMAIL = "user@example.com";
const EXPIRY = 900;
const COOLDOWN = 60;

const sendBody = (): ForgotPasswordMagicLinkSendBodyDto => ({ email: EMAIL });

const verifyBody = (): ForgotPasswordMagicLinkVerifyBodyDto => ({
  email: EMAIL,
  token: "a-token"
});

const setup = () => {
  const magicLinkRepo = {
    MAGIC_LINK_EXPIRY_SECONDS: EXPIRY,
    MAGIC_LINK_COOLDOWN_SECONDS: COOLDOWN,
    getCooldownRemaining: jest.fn().mockResolvedValue(0),
    hasExceededResendLimit: jest.fn().mockResolvedValue(false),
    createAndStoreToken: jest.fn().mockResolvedValue("a-token"),
    setRateLimits: jest.fn().mockResolvedValue(undefined),
    verifyToken: jest.fn().mockResolvedValue(true),
    cleanupAll: jest.fn().mockResolvedValue(undefined)
  } as unknown as jest.Mocked<MagicLinkForgotPasswordRepository>;

  const userService = {
    findByEmailWithAuth: jest
      .fn()
      .mockResolvedValue(buildUserWithAuth({ user: { email: EMAIL } }))
  };

  const emailDispatcher = createEmailDispatcherMock();
  const historyService = createLoginHistoryServiceMock();

  return {
    magicLinkRepo,
    userService,
    emailDispatcher,
    historyService,
    strategy: new MagicLinkForgotPasswordStrategy(
      magicLinkRepo,
      emailDispatcher,
      new MagicLinkCooldownGuard(magicLinkRepo),
      new MagicLinkResendLimitGuard(magicLinkRepo),
      new AuthExistsGuard(userService as never),
      new MagicLinkValidGuard(magicLinkRepo),
      new ForgotPasswordAuditService(historyService)
    )
  };
};

describe("MagicLinkForgotPasswordStrategy.sendLink", () => {
  it("emails a reset link carrying the token and the email", async () => {
    const { strategy, emailDispatcher } = setup();

    const result = await strategy.sendLink(sendBody());

    const [type, payload] = emailDispatcher.send.mock.calls[0] as [
      string,
      { data: { magicLinkUrl: string } }
    ];
    expect(type).toBe(EmailType.MAGIC_LINK);
    expect(payload.data.magicLinkUrl).toContain("token=a-token");
    expect(payload.data.magicLinkUrl).toContain(encodeURIComponent(EMAIL));
    expect(payload.data.magicLinkUrl).toContain("method=magic-link");
    // Must be the real client route (BUG-PASSWORD-02: was /reset-password, a 404).
    expect(payload.data.magicLinkUrl).toContain("/forgot-password/reset?");
    expect(result).toEqual({
      success: true,
      expiresIn: EXPIRY,
      cooldown: COOLDOWN
    });
  });

  it("reports the same success for an unknown email, and sends nothing", async () => {
    const { strategy, userService, magicLinkRepo, emailDispatcher } = setup();
    userService.findByEmailWithAuth.mockResolvedValue(null);

    const result = await strategy.sendLink(sendBody());

    expect(result.success).toBe(true);
    expect(magicLinkRepo.createAndStoreToken).not.toHaveBeenCalled();
    expect(emailDispatcher.send).not.toHaveBeenCalled();
  });

  it("treats a disabled account the same way", async () => {
    const { strategy, userService, emailDispatcher } = setup();
    userService.findByEmailWithAuth.mockResolvedValue(
      buildUserWithAuth({ auth: { isActive: false }, user: { email: EMAIL } })
    );

    await strategy.sendLink(sendBody());

    expect(emailDispatcher.send).not.toHaveBeenCalled();
  });

  it("refuses while the cooldown is running", async () => {
    const { strategy, magicLinkRepo } = setup();
    magicLinkRepo.getCooldownRemaining.mockResolvedValue(30);

    await expect(strategy.sendLink(sendBody())).rejects.toThrow(
      BadRequestError
    );
  });

  it("refuses once the resend limit is spent", async () => {
    const { strategy, magicLinkRepo } = setup();
    magicLinkRepo.hasExceededResendLimit.mockResolvedValue(true);

    await expect(strategy.sendLink(sendBody())).rejects.toThrow(
      BadRequestError
    );
  });
});

describe("MagicLinkForgotPasswordStrategy.verifyLink", () => {
  it("confirms a live link without spending it", async () => {
    const { strategy, magicLinkRepo } = setup();

    const result = await strategy.verifyLink(verifyBody());

    expect(magicLinkRepo.verifyToken).toHaveBeenCalledWith(EMAIL, "a-token");
    expect(magicLinkRepo.cleanupAll).not.toHaveBeenCalled();
    expect(result).toEqual({ success: true });
  });

  it("answers the same on every call while the link lives", async () => {
    const { strategy } = setup();

    const first = await strategy.verifyLink(verifyBody());
    const second = await strategy.verifyLink(verifyBody());

    expect(second).toEqual(first);
  });

  it("records and rejects an invalid token", async () => {
    const { strategy, magicLinkRepo, historyService } = setup();
    magicLinkRepo.verifyToken.mockResolvedValue(false);

    await expect(strategy.verifyLink(verifyBody())).rejects.toMatchObject({
      code: "FORGOT_PASSWORD_MAGIC_LINK_INVALID"
    });
    expect(historyService.recordFailedLogin).toHaveBeenCalled();
  });

  it("answers an unknown email with the same code as a wrong token", async () => {
    const { strategy, magicLinkRepo, userService, historyService } = setup();
    magicLinkRepo.verifyToken.mockResolvedValue(false);
    userService.findByEmailWithAuth.mockResolvedValue(null);

    await expect(strategy.verifyLink(verifyBody())).rejects.toMatchObject({
      code: "FORGOT_PASSWORD_MAGIC_LINK_INVALID"
    });
    expect(historyService.recordFailedLogin).not.toHaveBeenCalled();
  });
});
