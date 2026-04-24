import React, { useState, useContext, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useContent } from '../context/ContentContext';
import { searchHistory, statusFilters, platformFilters, needLearningFilters } from '../data/mockData';
import SearchBar from '../components/SearchBar';
import TagChip from '../components/TagChip';
import FilterBar from '../components/FilterBar';
import ContentCard from '../components/ContentCard';

/**
 * 搜索页
 * 支持搜索、筛选、历史记录
 */
function SearchScreen() {
  const navigation = useNavigation();
  const { state } = useContent();
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [selectedNeedLearning, setSelectedNeedLearning] = useState('all');

  // 搜索和筛选结果
  const filteredContents = useMemo(() => {
    let result = state.contents;

    // 关键词搜索
    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(keyword) ||
          item.summary.toLowerCase().includes(keyword) ||
          item.tags.some((tag) => tag.toLowerCase().includes(keyword)) ||
          item.topics.some((topic) => topic.toLowerCase().includes(keyword))
      );
    }

    // 状态筛选
    if (selectedStatus !== 'all') {
      result = result.filter((item) => item.status === selectedStatus);
    }

    // 平台筛选
    if (selectedPlatform === 'text') {
      result = result.filter((item) => !item.platform);
    } else if (selectedPlatform !== 'all') {
      result = result.filter((item) => item.platform === selectedPlatform);
    }

    // 是否需要学习筛选
    if (selectedNeedLearning === 'yes') {
      result = result.filter((item) => item.needLearning === true);
    } else if (selectedNeedLearning === 'no') {
      result = result.filter((item) => item.needLearning === false);
    }

    return result;
  }, [searchText, selectedStatus, selectedPlatform, selectedNeedLearning, state.contents]);

  // 点击搜索历史
  const handleHistoryPress = (keyword) => {
    setSearchText(keyword);
  };

  // 渲染搜索历史
  const renderSearchHistory = () => {
    if (searchText.trim()) return null;
    return (
      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>搜索历史</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.historyList}
        >
          {searchHistory.map((keyword, index) => (
            <TagChip
              key={index}
              label={keyword}
              onPress={() => handleHistoryPress(keyword)}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  // 空状态组件
  const ListEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>?</Text>
      </View>
      <Text style={styles.emptyTitle}>没有找到相关内容</Text>
      <Text style={styles.emptyDesc}>
        试试其他关键词或调整筛选条件
      </Text>
    </View>
  );

  // 列表头部（结果计数）
  const hasFilter = selectedStatus !== 'all' || selectedPlatform !== 'all' || selectedNeedLearning !== 'all' || searchText.trim();

  const resultsHeader = filteredContents.length > 0 ? (
    <Text style={styles.resultsCount}>
      {hasFilter ? `找到 ${filteredContents.length} 条结果` : `共 ${filteredContents.length} 条内容`}
    </Text>
  ) : null;

  return (
    <View style={styles.container}>
      {/* 固定顶部 */}
      <View style={styles.fixedHeader}>
        <View style={styles.searchContainer}>
          <SearchBar
            value={searchText}
            onChangeText={setSearchText}
            placeholder="搜索标题、标签、主题..."
            autoFocus={false}
          />
        </View>
        {renderSearchHistory()}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>是否需要学习</Text>
          <FilterBar
            filters={needLearningFilters}
            selectedFilter={selectedNeedLearning}
            onSelectFilter={(val) => {
              setSelectedNeedLearning(val);
              if (val !== 'all') {
                setSelectedStatus('all');
              }
            }}
          />
        </View>
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>学习状态</Text>
          <FilterBar
            filters={statusFilters}
            selectedFilter={selectedStatus}
            onSelectFilter={setSelectedStatus}
          />
        </View>
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>内容来源</Text>
          <FilterBar
            filters={platformFilters}
            selectedFilter={selectedPlatform}
            onSelectFilter={setSelectedPlatform}
          />
        </View>
      </View>

      {/* 结果列表 */}
      <FlatList
        data={filteredContents}
        renderItem={({ item }) => (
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
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsList}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={resultsHeader}
        ListEmptyComponent={ListEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  fixedHeader: {
    backgroundColor: colors.bg,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: 70,
    paddingBottom: spacing.sm,
  },
  historySection: {
    marginBottom: spacing.md,
  },
  historyTitle: {
    ...typography.captionBold,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  historyList: {
    paddingHorizontal: spacing.md,
  },
  filterSection: {
    marginBottom: spacing.xs,
  },
  filterLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  resultsSection: {
    marginTop: spacing.sm,
  },
  resultsCount: {
    ...typography.caption,
    color: colors.textTertiary,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  resultsList: {
    paddingBottom: 120,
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

export default SearchScreen;
