import { useAuthStore } from "@/context/store/AuthStore";
import { useCallback, useEffect, useState } from "react";

const COOLDOWN_SECONDS = 60;

export function useResendCode() {
  const resendVerification = useAuthStore((s) => s.resendVerification);
  const [seconds, setSeconds] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const resend = useCallback(async () => {
    setIsSending(true);
    const result = await resendVerification();
    setIsSending(false);

    if (result.status === "SUCCESS") {
      setSeconds(COOLDOWN_SECONDS);
      return { ok: true, message: "A new code has been sent to your email." };
    }
    return { ok: false, message: result.message };
  }, [resendVerification]);

  return { seconds, isSending, resend };
}