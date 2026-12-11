import CustomButton from "@/components/CustomButton";
import Header from "@/components/Header";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useAlert } from "@/context/AlertProvider";
import { useAuthStore } from "@/context/store/AuthStore";
import { useResendCode } from "@/hooks/useResendCode";

import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const VerifyCode = () => {
  const { user, verifyEmail, isLoading } = useAuthStore();
  const { showAlert, hideAlert } = useAlert();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { seconds, isSending, resend } = useResendCode();

  const handleResend = async () => {
    const result = await resend();
    showAlert(
      result.ok ? "Code sent" : "Error",
      result.message,
      "OK",
      "OK",
      hideAlert,
    );
  };

  const handleChange = (rawText: string, index: number) => {
    const text = rawText.replace(/\D/g, ""); // digits only
    let newOtp = [...otp];

    const allFilled = newOtp.every((digit) => digit !== "");
    if (allFilled) {
      return;
    }

    // Handle paste events
    if (text.length > 1) {
      const pastedText = text.slice(0, 6).split("");
      for (let i = 0; i < pastedText.length; i++) {
        newOtp[i] = pastedText[i] || "";
      }
      setOtp(newOtp);

      const lastFilledIndex = newOtp.findLastIndex((digit) => digit !== "");
      const focusIndex = Math.min(lastFilledIndex + 1, 5);
      inputRefs.current[focusIndex]?.focus();
    } else {
      // Handle single character input
      newOtp[index] = text;
      setOtp(newOtp);

      // Move focus to the next input if the current one is filled
      if (text && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  useEffect(() => {
    if (otp.every((digit) => digit !== "")) {
      handlePressSubmit();
    }
  }, [otp]);

  const handleKeypress = (
    index: number,
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePressSubmit = async () => {
    const verificationCode = otp.join("");

    if (verificationCode.length !== 6) {
      showAlert(
        "Error",
        "Please enter the 6-digit verification code",
        "Dismiss",
        "OK",
        hideAlert,
      );
      return;
    }

    setIsSubmitting(true);
    const result = await verifyEmail(verificationCode);
    setIsSubmitting(false);

    if (result.status === "SUCCESS") {
      router.replace("/home");
    } else {
      showAlert("Error", result.message, "Retry", "Retry", hideAlert);
    }
    // Clear the boxes and refocus the first one either way.
    setOtp(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();
  };

  return (
    <>
      <SafeAreaView>
        <View className="bg-primary h-full">
          <Header to={() => router.back()} name={""} />

          <ScrollView className="mt-20">
            <View className="mb-4 mx-4">
              <Text className="text-4xl text-center text-gray-700 font-psemibold">
                Email Verification
              </Text>
            </View>
            <View className="mb-4 mx-4">
              <Text className="text-md text-gray-700/50 text-center font-pmedium">
                Enter the code sent to{" "}
                <Text className="text-secondary/90 font-psemibold">
                  {user?.email}
                </Text>
              </Text>
            </View>

            <View className="flex-row justify-evenly mt-8 mx-4 mb-6">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  keyboardType="numeric"
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  maxLength={1}
                  value={digit}
                  onChangeText={(text) => handleChange(text, index)}
                  onKeyPress={(e) => handleKeypress(index, e)}
                  className="border border-gray-300 bg-secondary/10 font-pmedium w-16 h-16 text-center text-lg rounded-lg"
                />
              ))}
            </View>

            <View className="mt-16 mb-4 mx-4">
              <CustomButton
                title={"Verify"}
                handlePress={handlePressSubmit}
                isLoading={isSubmitting}
              />
            </View>

            <TouchableOpacity
              onPress={handleResend}
              disabled={seconds > 0 || isSending}
              className="mx-4 items-center"
            >
              <Text className="font-pmedium text-secondary underline">
                {seconds > 0
                  ? `Resend code in ${seconds}s`
                  : isSending
                    ? "Sending..."
                    : "Didn't get a code? Resend"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
      {isLoading && <LoadingOverlay />}
    </>
  );
};
export default VerifyCode;
