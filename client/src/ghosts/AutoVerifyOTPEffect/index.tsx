"use client";

// libs
import { useEffect, useRef } from "react";

const AutoVerifyOtpEffect = ({
  otpValue,
  otpLength,
  onVerify
}: {
  otpValue: string;
  otpLength: number;
  onVerify: () => void;
}) => {
  const onVerifyRef = useRef(onVerify);

  // Effects run in declaration order, so the verify effect below always
  // sees the latest callback.
  useEffect(() => {
    onVerifyRef.current = onVerify;
  });

  useEffect(() => {
    if (otpValue.length === otpLength) {
      onVerifyRef.current();
    }
  }, [otpValue, otpLength]);

  return null;
};

export default AutoVerifyOtpEffect;
