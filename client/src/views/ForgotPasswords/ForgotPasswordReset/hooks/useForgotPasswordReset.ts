"use client";

// libs
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
// requests
import { forgotPasswordReset } from "@/requests/forgotPassword";
// hooks
import { useAnnounce } from "@/hooks";
// others
import { useRouter } from "@/i18n/navigation";
import { queryErrorHandler } from "@/libs/query-client";
import { getApiErrorCode } from "@/utils";
import CONSTANTS from "@/constants";

const { LOGIN } = CONSTANTS.ROUTES;
const {
  FORGOT_PASSWORD_MAGIC_LINK_INVALID,
  FORGOT_PASSWORD_INVALID_RESET_TOKEN
} = CONSTANTS.ERROR_CODES;
const EXPIRED_CREDENTIAL_CODES: (string | undefined)[] = [
  FORGOT_PASSWORD_MAGIC_LINK_INVALID,
  FORGOT_PASSWORD_INVALID_RESET_TOKEN
];

// The submit is a user action, so a mutation's isPending is reliable here.
// For a magic link the link's own token is the credential; the OTP flow passes
// the reset token it got from verification.
export const useForgotPasswordReset = ({
  email,
  token,
  isMagicLink,
  successMessage
}: {
  email: string;
  token: string;
  isMagicLink: boolean;
  successMessage: string;
}) => {
  const router = useRouter();
  const tAnnounce = useTranslations("forgotPassword.announce");
  const { announce } = useAnnounce();
  // The link or reset token can run out while the user types the password.
  const [isCredentialExpired, setIsCredentialExpired] = useState(false);

  const mutation = useMutation({
    mutationFn: (newPassword: string) =>
      forgotPasswordReset(
        isMagicLink
          ? { email, newPassword, magicLinkToken: token }
          : { email, newPassword, resetToken: token }
      ),
    meta: { skipGlobalErrorToast: true },
    onMutate: () => {
      announce(tAnnounce("resetting"));
    },
    onSuccess: () => {
      toast.success(successMessage);
      router.push(LOGIN);
    },
    onError: (error) => {
      if (EXPIRED_CREDENTIAL_CODES.includes(getApiErrorCode(error))) {
        setIsCredentialExpired(true);
        return;
      }
      queryErrorHandler(error);
    }
  });

  return { ...mutation, isCredentialExpired };
};
