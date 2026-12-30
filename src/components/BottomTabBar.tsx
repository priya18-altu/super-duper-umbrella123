import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabKey } from '../types';
import { colors, radius } from '../theme';

interface TabItem {
  key: TabKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  activeIcon: React.ComponentProps<typeof Ionicons>['name'];
}

const TABS: TabItem[] = [
  { key: 'home', label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'schedule', label: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'budget', label: 'Budget', icon: 'wallet-outline', activeIcon: 'wallet' },
  { key: 'checklist', label: 'Tasks', icon: 'checkbox-outline', activeIcon: 'checkbox' },
];

interface BottomTabBarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  clashCount: number;
  pendingChecklistCount: number;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onSelectTab,
  clashCount,
  pendingChecklistCount,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      <View style={styles.row}>
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          const showDot =
            (tab.key === 'schedule' && clashCount > 0) ||
            (tab.key === 'checklist' && pendingChecklistCount > 0);
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onSelectTab(tab.key)}
              style={({ pressed }) => [
                styles.tabButton,
                pressed && styles.tabPressed,
              ]}
            >
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Ionicons
                  name={active ? tab.activeIcon : tab.icon}
                  size={21}
                  color={active ? colors.primary : colors.textMuted}
                />
                {showDot && (
                  <View
                    style={[
                      styles.dot,
                      tab.key === 'schedule'
                        ? { backgroundColor: colors.warning }
                        : { backgroundColor: colors.indigo },
                    ]}
                  />
                )}
              </View>
              <Text style={[styles.label, active && styles.labelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.tabBarBg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  tabPressed: {
    opacity: 0.7,
  },
  iconWrap: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: radius.pill,
    position: 'relative',
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
  dot: {
    position: 'absolute',
    top: 3,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
