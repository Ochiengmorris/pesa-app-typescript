import { NeoPressable } from "@/components/NeoBox";
import { colors } from "@/constants/theme";
import React from "react";
import { Image, Text, View } from "react-native";
import { icons } from "../constants";

// Back button (44) + its hard shadow (3). The right side gets a slot of the
// same width so the title stays centred.
const SLOT = 47;

const Header = ({
  to,
  name,
  right,
}: {
  to?: () => void;
  name: string;
  right?: React.ReactNode;
}) => {
  return (
    <View className="px-5 mt-4 mb-4 flex-row items-center justify-between">
      <View style={{ width: SLOT }}>
        {to && (
          <NeoPressable
            onPress={to}
            radius={14}
            offset={3}
            accessibilityLabel="Go back"
            contentClassName="w-11 h-11 items-center justify-center"
          >
            <Image
              source={icons.arrow_left}
              resizeMode="contain"
              tintColor={colors.ink}
              style={{ width: 20, height: 20 }}
            />
          </NeoPressable>
        )}
      </View>

      <Text
        className="flex-1 text-xl text-center font-pbold text-ink mx-2"
        numberOfLines={1}
      >
        {name}
      </Text>

      <View style={{ width: SLOT }} className="items-end">
        {right}
      </View>
    </View>
  );
};

export default Header;