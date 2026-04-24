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
import PlatformIcon from './PlatformIcon';

/**
 * 学习中卡片组件
 * 用于首页横向滚动展示正在学习的内容
 */
function LearningCard({
  title,
  platform,
  tags = [],
  onPress,
}) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* 顶部平台图标 */}
      <View style={styles.header}>
        <PlatformIcon platform={platform} size={20} />
      </View>

      {/* 标题 */}
      <Text style={styles.title} numberOfLines={2}>{title}</Text>

      {/* 标签 */}
      {tags.length > 0 ? (
        <View style={styles.tagsContainer}>
          <Text style={styles.tagText} numberOfLines={1}>
            {tags.slice(0, 2).join(' / ')}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 160,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.bodyBold,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  tagsContainer: {
    flex: 1,
  },
  tagText: {
    ...typography.small,
    color: colors.textTertiary,
  },
});

export default LearningCard;
