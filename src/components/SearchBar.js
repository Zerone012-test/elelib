import React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

/**
 * 搜索框组件
 * 支持输入、清除、自动聚焦等功能
 */
function SearchBar({
  value = '',
  onChangeText,
  placeholder = '搜索知识...',
  onFocus,
  autoFocus = false,
}) {
  return (
    <View style={styles.container}>
      {/* 搜索图标 */}
      <View style={styles.iconContainer}>
        <View style={styles.searchIcon}>
          <View style={styles.searchCircle} />
          <View style={styles.searchLine} />
        </View>
      </View>

      {/* 输入框 */}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        onFocus={onFocus}
        autoFocus={autoFocus}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />

      {/* 清除按钮 */}
      {value.length > 0 ? (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => onChangeText('')}
        >
          <View style={styles.clearIcon}>
            <View style={styles.clearLine1} />
            <View style={styles.clearLine2} />
          </View>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  iconContainer: {
    marginRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchIcon: {
    width: 16,
    height: 16,
    position: 'relative',
  },
  searchCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textTertiary,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  searchLine: {
    width: 2,
    height: 6,
    backgroundColor: colors.textTertiary,
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  input: {
    flex: 1,
    ...typography.body,
    fontSize: 15,
    height: 44,
    padding: 0,
    color: colors.textPrimary,
  },
  clearButton: {
    padding: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearLine1: {
    width: 8,
    height: 1.5,
    backgroundColor: colors.textSecondary,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1,
  },
  clearLine2: {
    width: 8,
    height: 1.5,
    backgroundColor: colors.textSecondary,
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
});

export default SearchBar;
