"use client";

// libs
import { useQuery } from "@tanstack/react-query";
// requests
import { verifyForgotPasswordMagicLink } from "@/requests/forgotPassword";

export const FORGOT_PASSWORD_MAGIC_LINK_QUERY_KEY = "forgotPasswordMagicLink";

// A query, not a mutation: verify is read-only on the server, so running it
// again (StrictMode's double mount, a reload, a second tab) is harmless. Its
// state lives in the cache by key, so a remount re-attaches to it — no mount
// effect, no run-once guard.
export const useVerifyForgotPasswordMagicLink = ({
  email,
  token,
  enabled
}: {
  email: string;
  token: string;
  enabled: boolean;
}) =>
  useQuery({
    queryKey: [FORGOT_PASSWORD_MAGIC_LINK_QUERY_KEY, email, token],
    queryFn: () => verifyForgotPasswordMagicLink(email, token),
    enabled,
    staleTime: Infinity,
    refetchOnReconnect: false,
    meta: { skipGlobalErrorToast: true }
  });
