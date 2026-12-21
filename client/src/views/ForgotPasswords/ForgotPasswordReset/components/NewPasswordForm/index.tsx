"use client";

// libs
import { FormProvider, useForm } from "react-hook-form";
// types
import type { ForgotPasswordResetFormValues } from "@/types/ForgotPasswordReset";
import type { ForgotPasswordResetMessages } from "@/types/libs";
// components
import CustomButton from "@/components/CustomButton";
import PasswordInput from "@/components/PasswordInput";
import PasswordRequirements from "../PasswordRequirements";
// forms
import { forgotPasswordResetFormProps } from "@/forms/ForgotPasswordReset";
// hooks
import { useSubmitGuard } from "@/hooks";
// others
import CONSTANTS from "@/constants";

const { NEW_PASSWORD, CONFIRM_PASSWORD } =
  CONSTANTS.FIELD_NAMES.FORGOT_PASSWORD_FIELD_NAMES;

const NewPasswordForm = ({
  onReset,
  isResetting,
  translations
}: {
  onReset: (newPassword: string, onSettled: () => void) => void;
  isResetting: boolean;
  translations: ForgotPasswordResetMessages["form"];
}) => {
  const methods = useForm<ForgotPasswordResetFormValues>({
    ...forgotPasswordResetFormProps
  });
  const { run, release } = useSubmitGuard();

  const {
    input: {
      labelNewPassword,
      placeholderNewPassword,
      labelConfirmPassword,
      placeholderConfirmPassword
    },
    requirements,
    button: { reset }
  } = translations;

  const onSubmit = (data: ForgotPasswordResetFormValues) =>
    run(() => onReset(data[NEW_PASSWORD], release));

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-5">
        <PasswordInput
          name={NEW_PASSWORD}
          label={labelNewPassword}
          placeholder={placeholderNewPassword}
          autoComplete="new-password"
          disabled={isResetting}
        />
        <PasswordInput
          name={CONFIRM_PASSWORD}
          label={labelConfirmPassword}
          placeholder={placeholderConfirmPassword}
          autoComplete="new-password"
          disabled={isResetting}
        />
        <PasswordRequirements labels={requirements} />
        <CustomButton
          type="submit"
          fullWidth
          loading={isResetting}
          disabled={isResetting}
        >
          {reset}
        </CustomButton>
      </form>
    </FormProvider>
  );
};

export default NewPasswordForm;
