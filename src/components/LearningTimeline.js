import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { formatRelativeTime } from '../utils/formatDate';

/**
 * 学习日志时间线组件
 * 以时间线形式展示学习记录
 */
function LearningTimeline({ logs = [], editing = false, onEditLog, onDeleteLog }) {
  if (logs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>暂无学习记录</Text>
      </View>
    );
  }

  // 获取行为图标颜色
  const getActionColor = (action) => {
    switch (action) {
      case '添加内容':
        return colors.textTertiary;
      case '开始学习':
        return colors.accent;
      case '继续学习':
        return colors.accent;
      case '标记完成':
        return colors.success;
      case '归档':
        return colors.border;
      case '今日已学习':
        return colors.accent;
      case '取消打卡':
        return colors.textTertiary;
      default:
        return colors.textSecondary;
    }
  };

  // 获取行为图标符号
  const getActionIcon = (action) => {
    switch (action) {
      case '添加内容':
        return '+';
      case '开始学习':
        return '▶';
      case '继续学习':
        return '▶';
      case '标记完成':
        return '✓';
      case '归档':
        return '□';
      case '今日已学习':
        return '★';
      case '取消打卡':
        return '○';
      default:
        return '●';
    }
  };

  return (
    <View style={styles.container}>
      {logs.map((log, index) => {
        const isLast = index === logs.length - 1;
        const actionColor = getActionColor(log.action);
        const actionIcon = getActionIcon(log.action);

        return (
          <View key={log.id} style={styles.logItem}>
            {/* 时间线轴 */}
            <View style={styles.timelineAxis}>
              {/* 图标节点 */}
              <View
                style={[
                  styles.dot,
                  { backgroundColor: actionColor },
                ]}
              >
                <Text style={styles.dotIcon}>{actionIcon}</Text>
              </View>
              {/* 连接线 */}
              {!isLast ? (
                <View style={styles.line} />
              ) : null}
            </View>

            {/* 日志内容 */}
            <View style={styles.logContent}>
              <View style={styles.logHeader}>
                <Text style={styles.actionText}>{log.action}</Text>
                <View style={styles.logHeaderRight}>
                  <Text style={styles.timeText}>
                    {formatRelativeTime(log.time)}
                  </Text>
                  {editing ? (
                    <View style={styles.editActions}>
                      <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => onEditLog && onEditLog(log)}
                      >
                        <Text style={styles.editBtnIcon}>✏</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteBtn}
                        onPress={() => onDeleteLog && onDeleteLog(log)}
                      >
                        <Text style={styles.deleteBtnIcon}>🗑</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </View>
              {log.detail ? (
                <Text style={styles.detailText}>{log.detail}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  emptyContainer: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  logItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  timelineAxis: {
    alignItems: 'center',
    width: 28,
    marginRight: spacing.sm,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotIcon: {
    fontSize: 10,
    color: colors.textWhite,
    fontWeight: '700',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    minHeight: 16,
  },
  logContent: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  logHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    ...typography.captionBold,
    color: colors.textPrimary,
  },
  timeText: {
    ...typography.small,
    color: colors.textTertiary,
  },
  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  editBtn: {
    padding: 2,
    marginRight: 4,
  },
  editBtnIcon: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  deleteBtn: {
    padding: 2,
  },
  deleteBtnIcon: {
    fontSize: 11,
    color: colors.danger,
  },
  detailText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});

export default LearningTimeline;
