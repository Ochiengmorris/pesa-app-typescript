import { icons } from "@/constants";
import { Transaction } from "@/context/store/AuthStore";
import { formatDate, formatDateInDay } from "@/utils/FormatDate";
import FormatMoney from "@/utils/FormatMoney";
import { describeTransaction, Tone } from "@/utils/transactionDisplay";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

const amountColor: Record<Tone, string> = {
  pending: "text-yellow-700/60",
  incoming: "text-green-700/60",
  outgoing: "text-red-700/60",
  inactive: "text-gray-400 line-through",
};

const statusColor: Record<Tone, string> = {
  pending: "text-yellow-700",
  incoming: "text-gray-500",
  outgoing: "text-gray-500",
  inactive: "text-red-700/70",
};

type Props = {
  item: Transaction;
  userId?: string;
  onPress?: (transaction: Transaction) => void;
  dateFormat?: "full" | "day";
  iconTint?: string;
};

const TransactionRow = ({
  item,
  userId,
  onPress,
  dateFormat = "full",
  iconTint = "#66488d",
}: Props) => {
  const info = describeTransaction(item, userId);
  const date =
    dateFormat === "day"
      ? formatDateInDay(item.transactionDate)
      : formatDate(item.transactionDate);

  const icon = info.isDeposit
    ? icons.money_add
    : info.incoming
    ? icons.receive
    : icons.send;

  return (
    <TouchableOpacity
      activeOpacity={0.5}
      disabled={!onPress}
      className="mx-5 flex-row justify-between items-center mb-4"
      onPress={() => onPress?.(item)}
    >
      <View className="flex-row items-center flex-1 mr-3">
        <View className="border border-gray-600/10 rounded-lg p-1 mr-4">
          <Image
            source={icon}
            resizeMode="contain"
            className="w-9 h-9"
            tintColor={iconTint}
          />
        </View>
        <View className="flex-1">
          <Text className="text-xl font-psemibold" numberOfLines={1}>
            {info.title}
          </Text>
          <Text className="text-xs text-gray-700 font-plight">
            Payment date {date}
          </Text>
          {info.statusLabel && (
            <Text className={`text-xs font-pmedium ${statusColor[info.tone]}`}>
              {info.statusLabel}
            </Text>
          )}
        </View>
      </View>

      <Text className={`text-xl font-pregular ${amountColor[info.tone]}`}>
        {info.sign}
        {FormatMoney(Math.abs(item.amount))} KES
      </Text>
    </TouchableOpacity>
  );
};

export default React.memo(TransactionRow);