import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { userStats, userInfo } from '../data/mockData';
import StatCard from '../components/StatCard';

/**
 * 个人中心页
 * 展示用户信息和统计数据
 */
function ProfileScreen() {
  const navigation = useNavigation();
  const [darkMode, setDarkMode] = useState(false);

  // 功能菜单列表
  const menuItems = [
    { icon: 'clock', label: '学习记录', desc: '查看完整学习历史' },
    { icon: 'star', label: '收藏夹', desc: '收藏的重要内容' },
    { icon: 'tag', label: '标签管理', desc: '整理和管理标签' },
    { icon: 'chart', label: '学习报告', desc: '查看学习数据统计' },
    { icon: 'setting', label: '设置', desc: '应用偏好设置' },
    { icon: 'bell', label: '通知设置', desc: 'n8n自动化通知配置' },
    { icon: 'help', label: '帮助与反馈', desc: '常见问题和意见反馈' },
    { icon: 'info', label: '关于', desc: '版本信息' },
  ];

  // 渲染菜单图标
  const renderMenuIcon = (icon) => {
    const iconColors = {
      clock: colors.accent,
      star: '#FFA940',
      tag: colors.success,
      chart: '#36CFC9',
      setting: colors.textSecondary,
      bell: '#FF9F0A',
      help: colors.accent,
      info: colors.textTertiary,
    };

    return (
      <View
        style={[
          styles.menuIconBox,
          { backgroundColor: (iconColors[icon] || colors.accent) + '15' },
        ]}
      >
        <Text style={{ fontSize: 16, color: iconColors[icon] || colors.accent }}>
          {icon === 'clock' ? 'T' :
           icon === 'star' ? 'S' :
           icon === 'tag' ? '#' :
           icon === 'chart' ? 'C' :
           icon === 'setting' ? 'G' :
           icon === 'bell' ? 'N' :
           icon === 'help' ? '?' :
           'i'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 用户信息区域 */}
        <TouchableOpacity
          style={styles.profileHeader}
          onPress={() => navigation.navigate('Auth')}
          activeOpacity={0.7}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userInfo.nickname.charAt(0)}
            </Text>
          </View>
          <Text style={styles.nickname}>{userInfo.nickname}</Text>
          <Text style={styles.description}>{userInfo.description}</Text>
        </TouchableOpacity>

        {/* 统计4宫格 */}
        <View style={styles.statsGrid}>
          <StatCard
            label="总内容"
            value={userStats.totalContents}
            color={colors.primary}
          />
          <StatCard
            label="学习中"
            value={userStats.learningCount}
            color={colors.accent}
          />
          <StatCard
            label="已完成"
            value={userStats.doneCount}
            color={colors.success}
          />
          <StatCard
            label="已归档"
            value={userStats.archivedCount}
            color={colors.textTertiary}
          />
        </View>

        {/* 学习数据面板 */}
        <View style={styles.dataPanel}>
          <Text style={styles.panelTitle}>本周学习</Text>
          <View style={styles.dataRow}>
            <View style={styles.dataItem}>
              <Text style={styles.dataValue}>{userStats.weeklyAdded}</Text>
              <Text style={styles.dataLabel}>新增内容</Text>
            </View>
            <View style={styles.dataDivider} />
            <View style={styles.dataItem}>
              <Text style={styles.dataValue}>{userStats.weeklyDone}</Text>
              <Text style={styles.dataLabel}>完成学习</Text>
            </View>
            <View style={styles.dataDivider} />
            <View style={styles.dataItem}>
              <Text style={styles.dataValue}>{userStats.weeklyMinutes}</Text>
              <Text style={styles.dataLabel}>学习分钟</Text>
            </View>
            <View style={styles.dataDivider} />
            <View style={styles.dataItem}>
              <Text style={[styles.dataValue, { color: colors.accent }]}>
                {userStats.streakDays}
              </Text>
              <Text style={styles.dataLabel}>连续天数</Text>
            </View>
          </View>
        </View>

        {/* 功能菜单列表 */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                if (item.icon === 'bell') {
                  navigation.navigate('NotificationSettings');
                }
              }}
            >
              {renderMenuIcon(item.icon)}
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDesc}>{item.desc}</Text>
              </View>
              <View style={styles.menuArrow}>
                <View style={styles.arrowLine1} />
                <View style={styles.arrowLine2} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* 深色模式切换 */}
        <View style={styles.darkModeSection}>
          <View style={styles.darkModeContent}>
            <Text style={styles.darkModeLabel}>深色模式</Text>
            <Text style={styles.darkModeDesc}>保护眼睛，夜间阅读更舒适</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{
              false: colors.border,
              true: colors.accent,
            }}
            thumbColor={colors.card}
          />
        </View>

        {/* 版本信息 */}
        <View style={styles.versionSection}>
          <Text style={styles.versionText}>elelib v1.0.0</Text>
        </View>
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
  profileHeader: {
    alignItems: 'center',
    paddingTop: 70,
    paddingBottom: spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    fontSize: 28,
    color: colors.textWhite,
    fontWeight: '700',
  },
  nickname: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dataPanel: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  panelTitle: {
    ...typography.h4,
    marginBottom: spacing.md,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dataItem: {
    flex: 1,
    alignItems: 'center',
  },
  dataDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.borderLight,
  },
  dataValue: {
    ...typography.h3,
    fontSize: 20,
    color: colors.accent,
    marginBottom: 2,
  },
  dataLabel: {
    ...typography.small,
    color: colors.textTertiary,
  },
  menuSection: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomColor: colors.borderLight,
    borderBottomWidth: 1,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    ...typography.body,
    fontSize: 15,
    marginBottom: 2,
  },
  menuDesc: {
    ...typography.small,
    color: colors.textTertiary,
  },
  menuArrow: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowLine1: {
    width: 6,
    height: 1.5,
    backgroundColor: colors.textTertiary,
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  arrowLine2: {
    width: 6,
    height: 1.5,
    backgroundColor: colors.textTertiary,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1,
  },
  darkModeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  darkModeContent: {
    flex: 1,
  },
  darkModeLabel: {
    ...typography.body,
    fontSize: 15,
    marginBottom: 2,
  },
  darkModeDesc: {
    ...typography.small,
    color: colors.textTertiary,
  },
  versionSection: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  versionText: {
    ...typography.small,
    color: colors.textTertiary,
  },
});

export default ProfileScreen;
