import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useContent } from '../context/ContentContext';
import LearningCard from '../components/LearningCard';
import ContentCard from '../components/ContentCard';

/**
 * 首页
 * 展示学习中内容和最近添加的内容
 */
function HomeScreen() {
  const navigation = useNavigation();
  const { state } = useContent();

  // 获取学习中的内容
  const learningContents = state.contents.filter(
    (item) => item.status === 'learning'
  );

  // 获取最近添加的内容（排除已归档）
  const recentContents = state.contents
    .filter((item) => item.status !== 'archived')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  // 渲染学习中卡片
  const renderLearningCard = ({ item }) => (
    <LearningCard
      title={item.title}
      platform={item.platform}
      tags={item.tags}
      onPress={() =>
        navigation.navigate('ContentDetail', { contentId: item.id })
      }
    />
  );

  // 渲染最近添加卡片
  const renderContentCard = ({ item }) => (
    <ContentCard
      title={item.title}
      summary={item.summary}
      tags={item.tags}
      platform={item.platform}
      status={item.status}
      createdAt={item.createdAt}
      contentType={item.contentType}
      onPress={() =>
        navigation.navigate('ContentDetail', { contentId: item.id })
      }
    />
  );

  // 渲染学习中区块
  const renderLearningSection = () => {
    if (learningContents.length === 0) {
      return null;
    }
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>学习中</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Learning')}>
            <Text style={styles.sectionMore}>查看全部</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={learningContents}
          renderItem={renderLearningCard}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.learningList}
        />
      </View>
    );
  };

  // 列表头部（学习中区块 + 最近添加标题）
  const ListHeader = () => (
    <>
      {renderLearningSection()}
      {recentContents.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>最近添加</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Search')}>
              <Text style={styles.sectionMore}>查看全部</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </>
  );

  return (
    <View style={styles.container}>
      {/* 顶部栏 */}
      <View style={styles.header}>
        <Text style={styles.logo}>elelib</Text>
        <View style={styles.headerRight}>
          {/* 放大镜图标 */}
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => navigation.navigate('Search')}
          >
            <View style={styles.searchIcon}>
              <View style={styles.searchCircle} />
              <View style={styles.searchLine} />
            </View>
          </TouchableOpacity>
          {/* 铃铛图标 */}
          <TouchableOpacity style={styles.bellButton}>
            <View style={styles.bellIcon}>
              <View style={styles.bellBody} />
              <View style={styles.bellDot} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* 主列表 */}
      <FlatList
        data={recentContents}
        renderItem={renderContentCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>?</Text>
            </View>
            <Text style={styles.emptyTitle}>还没有添加任何内容</Text>
            <Text style={styles.emptyDesc}>
              点击下方按钮，开始收集你的知识吧
            </Text>
          </View>
        }
      />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 60,
    paddingBottom: spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    ...typography.h2,
    fontFamily: 'DM Serif Display',
    color: colors.primary,
    fontSize: 26,
  },
  searchButton: {
    padding: spacing.sm,
  },
  searchIcon: {
    width: 20,
    height: 20,
    position: 'relative',
  },
  searchCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.textPrimary,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  searchLine: {
    width: 2,
    height: 6,
    backgroundColor: colors.textPrimary,
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  bellButton: {
    padding: spacing.sm,
    marginLeft: 8,
  },
  bellIcon: {
    width: 24,
    height: 24,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBody: {
    width: 18,
    height: 16,
    borderRadius: 9,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 2,
    borderColor: colors.textPrimary,
    borderBottomWidth: 0,
  },
  bellDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    position: 'absolute',
    top: 0,
    right: 0,
  },
  section: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    fontSize: 17,
  },
  sectionMore: {
    ...typography.caption,
    color: colors.accent,
  },
  learningList: {
    paddingHorizontal: spacing.md,
  },
  recentList: {
    paddingBottom: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: spacing.xl * 2,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  emptyIconText: {
    fontSize: 28,
    color: colors.accent,
    fontWeight: '700',
  },
  emptyTitle: {
    ...typography.h4,
    marginBottom: spacing.xs,
  },
  emptyDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default HomeScreen;
