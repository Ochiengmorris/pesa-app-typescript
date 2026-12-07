import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import TransactionRow from "@/components/TransactionRow";
import WalletCard from "@/components/WalletCard";
import { icons } from "@/constants";
import { Transaction, useAuthStore } from "@/context/store/AuthStore";
import { formatDateInDay } from "@/utils/FormatDate";
import FormatMoney from "@/utils/FormatMoney";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import moment from "moment";
import React, { useMemo, useState } from "react";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const WalletScreen = () => {
  const { user, transactions } = useAuthStore();
  const [filter, setFilter] = useState<string>("today");

  // Memoize the filtered data based on the selected filter and transactions
  const filteredData = useMemo(() => {
    const today = moment().format("YYYY-MM-DD");
    const yesterday = moment().subtract(1, "day").format("YYYY-MM-DD");
    const startOfWeek = moment().startOf("week").format("YYYY-MM-DD");
    const endOfWeek = moment().endOf("week").format("YYYY-MM-DD");
    const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
    const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");

    if (!transactions) return [];

    switch (filter) {
      case "today":
        return transactions.filter(
          (item) => moment(item.transactionDate).format("YYYY-MM-DD") === today,
        );
      case "yesterday":
        return transactions.filter(
          (item) =>
            moment(item.transactionDate).format("YYYY-MM-DD") === yesterday,
        );
      case "thisWeek":
        return transactions.filter(
          (item) =>
            moment(item.transactionDate).format("YYYY-MM-DD") >= startOfWeek &&
            moment(item.transactionDate).format("YYYY-MM-DD") <= endOfWeek,
        );
      case "thisMonth":
        return transactions.filter(
          (item) =>
            moment(item.transactionDate).format("YYYY-MM-DD") >= startOfMonth &&
            moment(item.transactionDate).format("YYYY-MM-DD") <= endOfMonth,
        );
      default:
        return transactions;
    }
  }, [filter, transactions]);

  return (
    <SafeAreaView>
      <View className="bg-primary h-full">
        <Header name={"My Wallet"} to={() => router.back()} />
        <WalletCard setFilter={setFilter} filter={filter} />
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          initialNumToRender={10}
          renderItem={({ item }) => (
            <TransactionRow
              item={item}
              userId={user?.id}
              dateFormat="day"
              iconTint="#752fce"
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title={"No Transactions yet"}
              subTitle={"Start Transacting Now!"}
            />
          }
          showsVerticalScrollIndicator={false}
        />

        <StatusBar backgroundColor="#d9d9d9" style="dark" />
      </View>
    </SafeAreaView>
  );
};

export default WalletScreen;
