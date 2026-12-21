// types
import type { RedisClientType } from "redis";
import type { AuthenticationService } from "@/modules/authentication/authentication.service";
import type { UserService } from "@/modules/user/user.service";
import type { LoginHistoryService } from "@/modules/login-history/services";
import type { EmailDispatcher } from "@/services/email/email.dispatcher";
// repositories
import { RedisOtpForgotPasswordRepository } from "./repositories/impl/redis-otp-forgot-password.repository";
import { RedisMagicLinkForgotPasswordRepository } from "./repositories/impl/redis-magic-link-forgot-password.repository";
import { RedisResetTokenRepository } from "./repositories/impl/redis-reset-token.repository";
// guards
import {
  OtpCooldownGuard,
  OtpResendLimitGuard,
  OtpLockoutGuard,
  MagicLinkCooldownGuard,
  MagicLinkResendLimitGuard,
  AuthExistsGuard,
  ResetTokenValidGuard,
  MagicLinkValidGuard
} from "./guards";
// others
import { ForgotPasswordService } from "./services/forgot-password";
import { ForgotPasswordAuditService } from "./services/forgot-password-audit";
import { OtpForgotPasswordStrategy } from "./strategies/otp-forgot-password";
import { MagicLinkForgotPasswordStrategy } from "./strategies/magic-link-forgot-password";
import { ForgotPasswordController } from "./forgot-password.controller";

export const createForgotPasswordModule = (
  redisClient: RedisClientType,
  authService: AuthenticationService,
  userService: UserService,
  loginHistorySvc: LoginHistoryService,
  emailDispatcher: EmailDispatcher
) => {
  const otpRepo = new RedisOtpForgotPasswordRepository(redisClient);
  const magicLinkRepo = new RedisMagicLinkForgotPasswordRepository(redisClient);
  const resetTokenRepo = new RedisResetTokenRepository(redisClient);

  const auditService = new ForgotPasswordAuditService(loginHistorySvc);

  const otpCooldownGuard = new OtpCooldownGuard(otpRepo);
  const otpResendLimitGuard = new OtpResendLimitGuard(otpRepo);
  const otpLockoutGuard = new OtpLockoutGuard(otpRepo);
  const magicLinkCooldownGuard = new MagicLinkCooldownGuard(magicLinkRepo);
  const magicLinkResendLimitGuard = new MagicLinkResendLimitGuard(
    magicLinkRepo
  );
  const authExistsGuard = new AuthExistsGuard(userService);
  const resetTokenValidGuard = new ResetTokenValidGuard(resetTokenRepo);
  const magicLinkValidGuard = new MagicLinkValidGuard(magicLinkRepo);

  const otpStrategy = new OtpForgotPasswordStrategy(
    otpRepo,
    resetTokenRepo,
    emailDispatcher,
    otpCooldownGuard,
    otpResendLimitGuard,
    otpLockoutGuard,
    authExistsGuard,
    auditService
  );
  const magicLinkStrategy = new MagicLinkForgotPasswordStrategy(
    magicLinkRepo,
    emailDispatcher,
    magicLinkCooldownGuard,
    magicLinkResendLimitGuard,
    authExistsGuard,
    magicLinkValidGuard,
    auditService
  );

  const forgotPasswordService = new ForgotPasswordService(
    authService,
    resetTokenRepo,
    magicLinkRepo,
    otpStrategy,
    magicLinkStrategy,
    authExistsGuard,
    resetTokenValidGuard,
    magicLinkValidGuard,
    auditService
  );

  return {
    forgotPasswordController: new ForgotPasswordController(
      forgotPasswordService
    )
  };
};
