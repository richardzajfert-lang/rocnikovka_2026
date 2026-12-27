import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/components/app-header";
import { Icon, type IconName } from "@/components/icon";
import { colors, fonts, typeScale } from "@/theme/tokens";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Domů", icon: "home" },
  { name: "kategorie", title: "Kategorie", icon: "grid" },
  { name: "hledat", title: "Hledat", icon: "search" },
  { name: "prodejci", title: "Prodejci", icon: "user" },
];

/** Without the space at the bottom edge; the default height would cut the labels. */
const TAB_BAR_HEIGHT = 58;

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        header: () => <AppHeader />,
        sceneStyle: { backgroundColor: colors.paper },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: TAB_BAR_HEIGHT + bottom,
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
        },
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: typeScale.label.size },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => <Icon name={icon} color={String(color)} />,
          }}
        />
      ))}
    </Tabs>
  );
}
