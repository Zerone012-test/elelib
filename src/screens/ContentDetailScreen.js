import React, { useState, useContext, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Alert,
  Linking,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useContent, ActionTypes } from '../context/ContentContext';
import { formatRelativeTime, formatDate } from '../utils/formatDate';
import { getPlatformName } from '../utils/platformDetect';
import PlatformIcon from '../components/PlatformIcon';
import StatusBadge from '../components/StatusBadge';
import TagChip from '../components/TagChip';
import LearningTimeline from '../components/LearningTimeline';
import Toast, { useToast } from '../components/Toast';

/**
 * 内容详情页
 * 展示内容完整信息和学习管理功能
 */
function ContentDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { state, dispatch } = useContent();
  const toast = useToast();
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [originalTextExpanded, setOriginalTextExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [editingLogs, setEditingLogs] = useState(false);
  const [editLogText, setEditLogText] = useState('');

  // 获取内容ID
  const contentId = route.params?.contentId;
  const content = state.contents.find((item) => item.id === contentId);

  // 设置右侧菜单按钮
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowMenu(!showMenu)}
        >
          <View style={styles.menuIcon}>
            <View style={styles.menuDot1} />
            <View style={styles.menuDot2} />
            <View style={styles.menuDot3} />
          </View>
        </TouchableOpacity>
      ),
    });
  }, [navigation, showMenu]);

  // 内容不存在
  if (!content) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>内容不存在</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
    return types[content.contentType] || '';
  };

  // 更新学习状态
  const handleStatusChange = (newStatus) => {
    dispatch({
      type: ActionTypes.UPDATE_STATUS,
      payload: {
        id: content.id,
        status: newStatus,
        detail: newStatus === 'learning' ? '开始学习' :
                newStatus === 'done' ? '标记完成' :
                newStatus === 'archived' ? '归档内容' : '标记未读',
      },
    });
    toast.show(
      newStatus === 'learning' ? '已开始学习' :
      newStatus === 'done' ? '已标记完成' :
      newStatus === 'archived' ? '已归档' : '已标记未读',
      'success'
    );
  };

  // 删除内容
  const handleDelete = () => {
    Alert.alert('确认删除', '删除后无法恢复，确定要删除吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          dispatch({ type: ActionTypes.DELETE_CONTENT, payload: content.id });
          toast.show('已删除', 'success');
          navigation.goBack();
        },
      },
    ]);
  };

  // 归档内容
  const handleArchive = () => {
    handleStatusChange('archived');
    setShowMenu(false);
  };

  // 检查今天是否已打卡
  const hasCheckedInToday = () => {
    const today = new Date().toDateString();
    return (content.logs || []).some(
      (log) => log.action === '今日已学习' && new Date(log.time).toDateString() === today
    );
  };

  const handleEditLog = (log) => {
    setEditingLog(log);
    setEditLogText(log.detail || '');
  };

  const handleDeleteLog = () => {
    if (!editingLog) return;
    dispatch({
      type: 'DELETE_LOG',
      payload: { id: content.id, logId: editingLog.id },
    });
    setEditingLog(null);
    toast.show('已删除记录', 'success');
  };

  // 今日打卡
  const handleCheckIn = () => {
    dispatch({
      type: ActionTypes.ADD_LOG,
      payload: {
        id: content.id,
        log: {
          action: '今日已学习',
          detail: '每日学习打卡',
        },
      },
    });
    toast.show('打卡成功', 'success');
  };

  // 渲染操作按钮
  const renderActionButtons = () => {
    const buttons = [];

    if (content.status === 'unread') {
      buttons.push({
        label: '开始学习',
        color: colors.accent,
        onPress: () => handleStatusChange('learning'),
      });
    }

    if (content.status === 'learning') {
      buttons.push({
        label: '标记完成',
        color: colors.success,
        onPress: () => handleStatusChange('done'),
      });
    }

    if (content.status !== 'archived') {
      buttons.push({
        label: '归档',
        color: colors.textTertiary,
        onPress: () => handleStatusChange('archived'),
      });
    }

    if (content.status === 'archived') {
      buttons.push({
        label: '取消归档',
        color: colors.accent,
        onPress: () => handleStatusChange('unread'),
      });
    }

    return (
      <View style={styles.actionButtons}>
        {buttons.map((btn, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.actionButton, { borderColor: btn.color }]}
            onPress={btn.onPress}
          >
            <Text style={[styles.actionButtonText, { color: btn.color }]}>
              {btn.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* 更多操作菜单 */}
      {showMenu ? (
        <TouchableOpacity
          style={styles.menuOverlay}
          onPress={() => setShowMenu(false)}
          activeOpacity={1}
        >
          <View style={styles.menuPanel}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                toast.show('编辑功能开发中', 'info');
              }}
            >
              <Text style={styles.menuItemText}>编辑内容</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                dispatch({
                  type: 'UPDATE_CONTENT',
                  payload: {
                    id: content.id,
                    updates: {
                      needLearning: !content.needLearning,
                      status: !content.needLearning ? 'archived' : 'unread',
                    },
                  },
                });
                toast.show(
                  content.needLearning ? '已取消学习需求' : '已标记为需要学习',
                  'success'
                );
              }}
            >
              <Text style={styles.menuItemText}>
                {content.needLearning ? '取消学习需求' : '标记为需要学习'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleArchive}>
              <Text style={styles.menuItemText}>归档</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
              <Text style={[styles.menuItemText, { color: colors.danger }]}>
                删除
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      ) : null}

      {/* 编辑日志弹窗 */}
      <Modal
        visible={!!editingLog}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingLog(null)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          onPress={() => setEditingLog(null)}
          activeOpacity={1}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.editLogKAV}
          >
            <View style={styles.editLogPanel} onStartShouldSetResponder={() => true}>
              <Text style={styles.editLogTitle}>编辑学习记录</Text>
              <Text style={styles.editLogAction}>
                操作：{editingLog?.action}
              </Text>
              <Text style={styles.editLogAction}>
                时间：{editingLog ? formatRelativeTime(editingLog.time) : ''}
              </Text>
              <TextInput
                style={styles.editLogInput}
                value={editLogText}
                onChangeText={setEditLogText}
                placeholder="记录你的学习内容..."
                placeholderTextColor={colors.textTertiary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                autoFocus
              />
              <View style={styles.editLogActions}>
                <TouchableOpacity
                  style={styles.editLogCancelBtn}
                  onPress={() => setEditingLog(null)}
                >
                  <Text style={styles.editLogCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.editLogDeleteBtn}
                  onPress={handleDeleteLog}
                >
                  <Text style={styles.editLogDeleteText}>删除</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.editLogSaveBtn}
                  onPress={() => {
                    dispatch({
                      type: 'UPDATE_LOG',
                      payload: {
                        id: content.id,
                        logId: editingLog.id,
                        detail: editLogText,
                      },
                    });
                    setEditingLog(null);
                    toast.show('已保存', 'success');
                  }}
                >
                  <Text style={styles.editLogSaveText}>保存</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 内容标题 */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{content.title}</Text>
        </View>

        {/* 元信息行 */}
        <View style={styles.metaRow}>
          {content.platform ? (
            <View style={styles.metaItem}>
              <PlatformIcon platform={content.platform} size={16} />
              <Text style={styles.metaText}>
                {getPlatformName(content.platform)}
              </Text>
            </View>
          ) : null}
          <Text style={styles.metaDivider}>|</Text>
          <Text style={styles.metaText}>{formatDate(content.createdAt)}</Text>
          <Text style={styles.metaDivider}>|</Text>
          {content.needLearning ? (
            hasCheckedInToday() ? (
              <View style={styles.checkInBadge}>
                <Text style={styles.checkInBadgeText}>已打卡</Text>
              </View>
            ) : (
              <View style={styles.uncheckBadge}>
                <Text style={styles.uncheckBadgeText}>未打卡</Text>
              </View>
            )
          ) : (
            <StatusBadge status={content.status} />
          )}
          {getContentTypeLabel() ? (
            <>
              <Text style={styles.metaDivider}>|</Text>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>
                  {getContentTypeLabel()}
                </Text>
              </View>
            </>
          ) : null}
        </View>

        {/* 原始链接 */}
        {content.url ? (
          <TouchableOpacity
            style={styles.linkSection}
            onPress={() => {
              let url = content.url;
              if (url && !url.startsWith('http')) {
                url = 'https://' + url;
              }
              Linking.openURL(url).catch((err) => {
                Alert.alert('无法打开', '该链接无法在设备上打开');
              });
            }}
          >
            <Text style={styles.linkIcon}>🔗</Text>
            <Text style={styles.linkUrl} numberOfLines={1}>{content.url}</Text>
            <View style={styles.linkArrow}><Text style={styles.linkArrowText}>→</Text></View>
          </TouchableOpacity>
        ) : null}

        {/* 摘要区域 */}
        {content.summary ? (
          <View style={styles.summarySection}>
            <Text style={styles.sectionLabel}>摘要</Text>
            <Text
              style={styles.summaryText}
              numberOfLines={summaryExpanded ? undefined : 3}
            >
              {content.summary}
            </Text>
            {content.summary.length > 80 ? (
              <TouchableOpacity
                style={styles.expandButton}
                onPress={() => setSummaryExpanded(!summaryExpanded)}
              >
                <Text style={styles.expandButtonText}>
                  {summaryExpanded ? '收起' : '展开全部'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* 备注 */}
        <View style={styles.noteSection}>
          <Text style={styles.sectionLabel}>备注</Text>
          <TextInput
            style={styles.noteInput}
            value={content.note || ''}
            placeholder="添加备注..."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            onChangeText={(text) => {
              dispatch({
                type: 'UPDATE_CONTENT',
                payload: {
                  id: content.id,
                  updates: { note: text },
                },
              });
            }}
          />
        </View>

        {/* 原始内容 */}
        {content.originalText ? (
          <View style={styles.originalTextSection}>
            <Text style={styles.sectionLabel}>原始内容</Text>
            <Text
              style={styles.originalTextContent}
              numberOfLines={originalTextExpanded ? undefined : 3}
            >
              {content.originalText}
            </Text>
            {content.originalText.length > 80 ? (
              <TouchableOpacity
                style={styles.expandButton}
                onPress={() => setOriginalTextExpanded(!originalTextExpanded)}
              >
                <Text style={styles.expandButtonText}>
                  {originalTextExpanded ? '收起' : '展开全部'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* 主题词和标签区域 */}
        <View style={styles.tagsSection}>
          {content.topics && content.topics.length > 0 ? (
            <View style={styles.tagGroup}>
              <Text style={styles.sectionLabel}>主题词</Text>
              <View style={styles.chipsRow}>
                {content.topics.map((topic, index) => (
                  <TagChip
                    key={index}
                    label={topic}
                    selected
                    color={colors.accent}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {content.tags && content.tags.length > 0 ? (
            <View style={styles.tagGroup}>
              <Text style={styles.sectionLabel}>标签</Text>
              <View style={styles.chipsRow}>
                {content.tags.map((tag, index) => (
                  <TagChip
                    key={index}
                    label={tag}
                    color={colors.accent}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {content.semanticCategory ? (
            <View style={styles.tagGroup}>
              <Text style={styles.sectionLabel}>分类</Text>
              <TagChip
                label={content.semanticCategory}
                selected
                color={colors.success}
              />
            </View>
          ) : null}
        </View>

        {/* 学习状态管理 - 仅需要学习的内容显示 */}
        {content.needLearning ? (
        <View style={styles.statusSection}>
          <Text style={styles.sectionLabel}>学习状态</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusText}>当前状态：</Text>
            <StatusBadge status={content.status} />
          </View>
          {content.status === 'learning' ? (
            <TouchableOpacity
              style={[
                styles.checkInButton,
                hasCheckedInToday() && styles.checkInButtonDisabled,
              ]}
              onPress={handleCheckIn}
              disabled={hasCheckedInToday()}
            >
              <Text style={[
                styles.checkInButtonText,
                hasCheckedInToday() && styles.checkInButtonTextDisabled,
              ]}>
                {hasCheckedInToday() ? '已打卡 ✓' : '今日打卡'}
              </Text>
            </TouchableOpacity>
          ) : null}
          {renderActionButtons()}
        </View>
        ) : null}

        {/* 学习日志 - 仅需要学习的内容显示 */}
        {content.needLearning ? (
        <View style={styles.timelineSection}>
          <View style={styles.logSectionHeader}>
            <Text style={styles.sectionLabel}>学习日志</Text>
            <TouchableOpacity
              style={styles.logEditToggle}
              onPress={() => setEditingLogs(!editingLogs)}
            >
              <Text style={styles.logEditToggleText}>
                {editingLogs ? '完成' : '✏'}
              </Text>
            </TouchableOpacity>
          </View>
          <LearningTimeline
            logs={content.logs || []}
            editing={editingLogs}
            onEditLog={(log) => {
              setEditingLog(log);
            }}
            onDeleteLog={(log) => {
              dispatch({
                type: 'DELETE_LOG',
                payload: { id: content.id, logId: log.id },
              });
              toast.show('已删除记录', 'success');
            }}
          />
        </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  menuButton: {
    padding: spacing.sm,
    marginRight: spacing.xs,
  },
  menuIcon: {
    width: 20,
    height: 20,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  menuDot1: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textPrimary,
  },
  menuDot2: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textPrimary,
  },
  menuDot3: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textPrimary,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 100,
    justifyContent: 'flex-end',
  },
  menuPanel: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: spacing.xs,
    minWidth: 140,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  menuItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
  },
  menuItemText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginHorizontal: spacing.sm,
  },
  editLogKAV: {
    backgroundColor: 'transparent',
  },
  editLogPanel: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  editLogTitle: {
    ...typography.h4,
    marginBottom: spacing.sm,
  },
  editLogAction: {
    ...typography.caption,
    color: colors.textTertiary,
    marginBottom: spacing.xs,
  },
  editLogInput: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
  editLogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  editLogCancelBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  editLogCancelText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  editLogDeleteBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: '#FFF0F0',
  },
  editLogDeleteText: {
    ...typography.body,
    color: colors.danger,
  },
  editLogSaveBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  editLogSaveText: {
    ...typography.body,
    color: colors.textWhite,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  emptyText: {
    ...typography.h4,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  backButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
  },
  titleSection: {
    paddingHorizontal: spacing.md,
    paddingTop: 50,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.h2,
    fontFamily: 'DM Serif Display',
    fontSize: 22,
    lineHeight: 32,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  metaDivider: {
    ...typography.small,
    color: colors.border,
  },
  typeBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeBadgeText: {
    ...typography.small,
    color: colors.accent,
    fontWeight: '600',
  },
  checkInBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#E8F9ED',
  },
  checkInBadgeText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.success,
  },
  uncheckBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#FFF3E0',
  },
  uncheckBadgeText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.warning,
  },
  summarySection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteInput: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 22,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  sectionLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  summaryText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  expandButton: {
    marginTop: spacing.xs,
  },
  expandButtonText: {
    ...typography.tag,
    color: colors.accent,
    fontWeight: '600',
  },
  tagsSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagGroup: {
    marginBottom: spacing.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  linkSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.sm,
  },
  linkIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  linkUrl: {
    flex: 1,
    ...typography.caption,
    color: colors.accent,
  },
  linkArrow: {
    marginLeft: spacing.sm,
  },
  linkArrowText: {
    fontSize: 16,
    color: colors.textTertiary,
  },
  originalTextSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  originalTextContent: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  statusSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  checkInButton: {
    backgroundColor: '#D4A853',
    borderRadius: 10,
    paddingVertical: spacing.sm + spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  checkInButtonDisabled: {
    backgroundColor: '#D1D1D6',
  },
  checkInButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
    fontSize: 15,
  },
  checkInButtonTextDisabled: {
    color: '#8E8E93',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm + spacing.xs,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    ...typography.tag,
    fontWeight: '600',
  },
  timelineSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  logEditToggle: {
    padding: spacing.xs,
  },
  logEditToggleText: {
    ...typography.caption,
    color: colors.accent,
    fontSize: 14,
  },
});

export default ContentDetailScreen;
