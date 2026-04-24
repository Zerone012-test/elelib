import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { formatRelativeTime } from '../utils/formatDate';
import PlatformIcon from './PlatformIcon';
import StatusBadge from './StatusBadge';

/**
 * 内容卡片组件
 * 用于在列表中展示内容摘要信息
 */
function ContentCard({
  title,
  summary,
  tags = [],
  platform,
  status,
  createdAt,
  contentType,
  onPress,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };
  // 根据状态获取右上角圆点颜色
  const getStatusColor = () => {
    switch (status) {
      case 'learning':
        return colors.accent;
      case 'done':
        return colors.success;
      case 'archived':
        return colors.border;
      default:
        return colors.textTertiary;
    }
  };

  // 获取内容类型标签
  const getContentTypeLabel = () => {
    const types = {
      video: '视频',
      article: '文章',
      book: '书籍',
      podcast: '播客',
      course: '课程',
      other: '其他',
    };
    return types[contentType] || '';
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.container,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
      <View style={styles.content}>
        {/* 右上角状态圆点 */}
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />

        {/* 标题行 */}
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
          <StatusBadge status={status} />
        </View>

        {/* 摘要 */}
        {summary ? (
          <Text style={styles.summary} numberOfLines={2}>{summary}</Text>
        ) : null}

        {/* 底部信息行 */}
        <View style={styles.bottomRow}>
          {/* 标签 */}
          <View style={styles.tagsContainer}>
            {tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tagItem}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          {/* 平台图标和时间 */}
          <View style={styles.metaInfo}>
            {platform ? (
              <PlatformIcon platform={platform} size={14} />
            ) : null}
            {getContentTypeLabel() ? (
              <Text style={styles.contentTypeText}>{getContentTypeLabel()}</Text>
            ) : null}
            <Text style={styles.timeText}>
              {formatRelativeTime(createdAt)}
            </Text>
          </View>
        </View>
      </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  content: {
    padding: spacing.md,
    position: 'relative',
  },
  statusDot: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    paddingRight: 16,
  },
  title: {
    ...typography.h4,
    flex: 1,
    marginRight: spacing.sm,
  },
  summary: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagsContainer: {
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
  },
  tagItem: {
    backgroundColor: colors.accentLight,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 4,
    marginBottom: 2,
  },
  tagText: {
    ...typography.small,
    color: colors.accent,
  },
  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contentTypeText: {
    ...typography.small,
    color: colors.textTertiary,
  },
  timeText: {
    ...typography.small,
    color: colors.textTertiary,
  },
});

export default ContentCard;
