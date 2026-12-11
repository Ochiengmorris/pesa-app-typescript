import NeoBox from "@/components/NeoBox";
import { icons } from "@/constants";
import { colors } from "@/constants/theme";
import { Href, router, useSegments } from "expo-router";
import { Image, LayoutAnimation, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// One entry per tab. `name` is the file name inside app/(tabs)/.
const TABS: {
  name: string;
  label: string;
  icon: keyof typeof icons;
  href: Href;
}[] = [
  { name: "home", label: "Home", icon: "home", href: "/home" as Href },
  { name: "wallet", label: "Wallet", icon: "wallet", href: "/wallet" as Href },
  { name: "bills", label: "Bills", icon: "copy_alt", href: "/bills" as Href },
  {
    name: "analytics",
    label: "Analytics",
    icon: "chart_histogram",
    href: "/analytics" as Href,
  },
  {
    name: "profile",
    label: "Profile",
    icon: "user_outline",
    href: "/profile" as Href,
  },
];

const ITEM = 44; // touch target size, also the height of the active pill

export default function NeoTabBar() {
  const insets = useSafeAreaInsets();
  const segments = useSegments() as string[];
  // e.g. ["(tabs)", "wallet"] -> "wallet"
  const activeName = segments[segments.length - 1];

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 8,
        // Edge-to-edge is on by default now, so keep clear of the system nav bar.
        paddingBottom: Math.max(insets.bottom, 12),
        backgroundColor: colors.white,
      }}
    >
      <NeoBox
        radius={32}
        offset={4}
        contentStyle={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 6,
        }}
      >
        {TABS.map((tab) => {
          const isFocused = activeName === tab.name;

          const onPress = () => {
            if (isFocused) return;
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            router.navigate(tab.href);
          };

          const iconEl = (
            <Image
              source={icons[tab.icon]}
              resizeMode="contain"
              style={{ width: 22, height: 22, tintColor: colors.ink }}
            />
          );

          return (
            <Pressable
              key={tab.name}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isFocused }}
              hitSlop={4}
            >
              {isFocused ? (
                <NeoBox
                  bg={colors.brand}
                  radius={ITEM / 2}
                  offset={3}
                  // NeoBox reserves room for its shadow; cancel it so every
                  // item sits on the same centre line.
                  style={{ marginRight: -3, marginBottom: -3 }}
                  contentStyle={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    height: ITEM,
                    paddingHorizontal: 12,
                  }}
                >
                  {iconEl}
                  <Text
                    numberOfLines={1}
                    className="font-pbold text-ink text-xs"
                  >
                    {tab.label}
                  </Text>
                </NeoBox>
              ) : (
                <View
                  style={{
                    width: ITEM,
                    height: ITEM,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {iconEl}
                </View>
              )}
            </Pressable>
          );
        })}
      </NeoBox>
    </View>
  );
}