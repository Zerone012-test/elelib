import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

/**
 * 学习状态徽章组件
 * 根据不同状态显示不同颜色和文字
 */
function StatusBadge({ status }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'unread':
        return {
          label: '未读',
          backgroundColor: '#F2F2F7',
          textColor: '#8E8E93',
        };
      case 'learning':
        return {
          label: '学习中',
          backgroundColor: colors.accentLight,
          textColor: colors.accent,
        };
      case 'done':
        return {
          label: '已完成',
          backgroundColor: '#E8F9ED',
          textColor: colors.success,
        };
      case 'archived':
        return {
          label: '已归档',
          backgroundColor: '#F2F2F7',
          textColor: '#8E8E93',
        };
      default:
        return {
          label: '未知',
          backgroundColor: '#F2F2F7',
          textColor: colors.textTertiary,
        };
    }
  };

  const config = getStatusConfig();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: config.backgroundColor },
      ]}
    >
      <Text style={[styles.label, { color: config.textColor }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    ...typography.small,
    fontWeight: '600',
  },
});

export default StatusBadge;
