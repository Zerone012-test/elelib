import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

/**
 * 标签芯片组件
 * 用于展示标签、筛选选项等
 */
function TagChip({
  label,
  selected = false,
  onPress,
  onRemove,
  color,
}) {
  const isSelected = selected;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selected,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <Text
        style={[
          styles.label,
          isSelected && styles.selectedLabel,
        ]}
      >
        {label}
      </Text>

      {/* 删除按钮 */}
      {onRemove ? (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <View style={styles.removeIcon}>
            <View style={styles.removeLine1} />
            <View style={styles.removeLine2} />
          </View>
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  selected: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  label: {
    ...typography.tag,
    color: colors.textSecondary,
  },
  selectedLabel: {
    color: colors.accent,
  },
  removeButton: {
    marginLeft: 4,
    padding: 2,
  },
  removeIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeLine1: {
    width: 6,
    height: 1,
    backgroundColor: colors.textSecondary,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  removeLine2: {
    width: 6,
    height: 1,
    backgroundColor: colors.textSecondary,
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
  },
});

export default TagChip;
