"use client";

// types
import type { ForgotPasswordResetMessages } from "@/types/libs";
// components
import NewPasswordForm from "../../components/NewPasswordForm";
import ResetLinkError from "../../components/ResetLinkError";
import ResetLinkInvalid from "../../components/ResetLinkInvalid";
import ResetLinkVerifying from "../../components/ResetLinkVerifying";
// hooks
import { useForgotPasswordReset } from "../../hooks/useForgotPasswordReset";
import { useVerifyForgotPasswordMagicLink } from "../../hooks/useVerifyForgotPasswordMagicLink";
// others
import { getApiErrorCode } from "@/utils";
import CONSTANTS from "@/constants";

const { MAGIC_LINK } = CONSTANTS.LOGIN_HISTORY.METHOD;
const { FORGOT_PASSWORD_MAGIC_LINK_INVALID } = CONSTANTS.ERROR_CODES;

// Picks the branch from the link check and the reset: verifying → link
// invalid → could not check → form. The OTP flow arrives with a reset token
// already checked, so it goes straight to the form.
const ForgotPasswordResetForm = ({
  email,
  token,
  method,
  translations
}: {
  email: string;
  token: string;
  method?: string;
  translations: ForgotPasswordResetMessages;
}) => {
  const isMagicLink = method === MAGIC_LINK;
  const { form, message } = translations;

  const verify = useVerifyForgotPasswordMagicLink({
    email,
    token,
    enabled: isMagicLink
  });
  const reset = useForgotPasswordReset({
    email,
    token,
    isMagicLink,
    successMessage: message.success
  });

  const isLinkInvalid =
    reset.isCredentialExpired ||
    getApiErrorCode(verify.error) === FORGOT_PASSWORD_MAGIC_LINK_INVALID;

  if (isLinkInvalid)
    return (
      <ResetLinkInvalid
        email={email}
        labels={{
          message: message.error.tokenExpired,
          requestNewLink: form.button.requestNewLink
        }}
      />
    );

  if (isMagicLink && verify.isError)
    return (
      <ResetLinkError
        onRetry={() => void verify.refetch()}
        isRetrying={verify.isFetching}
        labels={{
          message: message.error.verifyFailed,
          tryAgain: form.button.tryAgain
        }}
      />
    );

  if (isMagicLink && verify.isPending)
    return <ResetLinkVerifying label={message.verifying} />;

  return (
    <NewPasswordForm
      onReset={(newPassword, onSettled) =>
        reset.mutate(newPassword, { onSettled })
      }
      isResetting={reset.isPending}
      translations={form}
    />
  );
};

export default ForgotPasswordResetForm;
