import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CustomButton from "@/components/CustomButton";
import Header from "@/components/Header";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useAlert } from "@/context/AlertProvider";
import { useAuthStore } from "@/context/store/AuthStore";
import {
  parseAmount,
  sanitizeAmountInput,
  validateAmount,
} from "@/utils/amount";
import FormatMoney from "@/utils/FormatMoney";
import { router } from "expo-router";

const MIN_TOP_UP = 50;
const FEE_THRESHOLD = 100;
const FEE_RATE = 0.025;

const round2 = (n: number) => Math.round(n * 100) / 100;

const TopUp = () => {
  const { showAlert, hideAlert } = useAlert();
  const { deposit, isLoading } = useAuthStore();
  const [amount, setAmount] = useState("");

  const parsedAmount = parseAmount(amount);
  const fees = parsedAmount > FEE_THRESHOLD ? round2(parsedAmount * FEE_RATE) : 0;
  const totalAmount = round2(parsedAmount + fees);
  const belowMinimum = parsedAmount < MIN_TOP_UP;

  const handleTopUp = async () => {
    const amountError = validateAmount(parsedAmount);
    if (amountError) {
      showAlert("Error", amountError);
      return;
    }
    if (belowMinimum) {
      showAlert("Error", `The minimum top-up is KES ${MIN_TOP_UP}.`);
      return;
    }

    // The wallet is credited with the amount; the fee is the service charge.
    const response = await deposit({ amount: parsedAmount });
    if (response.status === "SUCCESS") {
      showAlert("Success", "Top-Up successful.", "OK", undefined, hideAlert);
      setAmount("");
      router.navigate("/home");
    } else {
      showAlert("Error", response.message);
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <Header name={"Top-up"} to={() => router.back()} />

        <View className={`space-y-2 mx-4 mt-7`}>
          <Text className="mb-2 text-gray-700 font-psemibold">Amount</Text>
          <TextInput
            className="text-center p-4 rounded-2xl bg-primary border border-gray-500/30 flex-row justify-center items-center font-psemibold text-2xl text-secondary focus:border-secondary/80"
            value={amount}
            placeholder={"0"}
            placeholderTextColor={"#7b7b8b"}
            onChangeText={(ev) => setAmount(sanitizeAmountInput(ev))}
            keyboardType="decimal-pad"
          />
        </View>

        <View className="border border-gray-400/40 rounded-2xl px-4 py-2 mx-4 mt-4">
          <View className="flex flex-row justify-between py-4">
            <Text className="font-psemibold text-lg">Service value</Text>
            <Text className="font-psemibold text-xl">
              {FormatMoney(parsedAmount, 2)} KES
            </Text>
          </View>
          <View className="flex flex-row justify-between py-4 border-b border-gray-400/40">
            <Text className="font-psemibold text-lg">Fees</Text>
            <Text className="font-psemibold text-xl">
              {FormatMoney(fees, 2)} KES
            </Text>
          </View>
          <View className="flex flex-row justify-between py-4">
            <Text className="font-psemibold text-lg">Total Amount</Text>
            <Text className="font-psemibold text-xl">
              {FormatMoney(totalAmount, 2)} KES
            </Text>
          </View>
        </View>

        <Text className="text-center text-sm mt-4 mx-4 font-psemibold text-gray-700">
          Please note that you will receive a 2.5% service fee on the top-up
          amount.
        </Text>

        {amount !== "" && belowMinimum && (
          <Text className="text-center text-sm mt-4 font-psemibold text-red-700">
            Minimum amount entry is KES {MIN_TOP_UP}
          </Text>
        )}

        <CustomButton
          containerStyles={"m-4 "}
          title={`Pay ${FormatMoney(totalAmount, 2)} KES`}
          handlePress={handleTopUp}
          isLoading={isLoading}
        />
      </KeyboardAvoidingView>
      {isLoading && <LoadingOverlay />}
    </SafeAreaView>
  );
};

export default TopUp;