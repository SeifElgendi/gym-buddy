import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  padded?: boolean;
}

export function Screen({ children, scroll = false, style, padded = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const contentStyle = [
    styles.content,
    padded && styles.padded,
    { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 },
    style,
  ];

  if (scroll) {
    return (
      <ScrollView style={styles.flex} contentContainerStyle={contentStyle}>
        {children}
      </ScrollView>
    );
  }

  return <View style={[styles.flex, contentStyle]}>{children}</View>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  padded: { paddingHorizontal: 20 },
});
