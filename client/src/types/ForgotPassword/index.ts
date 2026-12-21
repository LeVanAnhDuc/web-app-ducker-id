export type SendOtpResponse = {
  success: boolean;
  expiresIn: number;
  cooldown: number;
};

export type VerifyOtpResponse = {
  success: boolean;
  resetToken: string;
};

export type SendMagicLinkResponse = {
  success: boolean;
  expiresIn: number;
  cooldown: number;
};

// Verify only confirms the link is live; reset takes the link's own token.
export type VerifyMagicLinkResponse = {
  success: boolean;
};

// Exactly one credential: the OTP flow's reset token or the magic link's token.
export type ResetPasswordPayload = {
  email: string;
  newPassword: string;
} & (
  | { resetToken: string; magicLinkToken?: never }
  | { magicLinkToken: string; resetToken?: never }
);

export type ResetPasswordResponse = {
  success: boolean;
};
