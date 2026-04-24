import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

/**
 * 统计卡片组件
 * 用于展示统计数据
 */
function StatCard({ label, value, color = colors.primary }) {
  return (
    <View style={styles.container}>
      <Text
        style={[styles.value, { color }]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    flex: 1,
  },
  value: {
    ...typography.h2,
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

export default StatCard;
