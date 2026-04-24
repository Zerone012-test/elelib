import React, { useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useContent } from '../context/ContentContext';
import ContentCard from '../components/ContentCard';

function LearningScreen() {
  const navigation = useNavigation();
  const { state } = useContent();
  const [activeTab, setActiveTab] = useState('unread'); // unread | learning | done

  const tabs = [
    { key: 'unread', label: '待学习' },
    { key: 'learning', label: '学习中' },
    { key: 'done', label: '已完成' },
  ];

  const filteredContents = state.contents.filter((item) => {
    if (activeTab === 'unread') return item.needLearning === true && item.status === 'unread';
    if (activeTab === 'learning') return item.status === 'learning';
    if (activeTab === 'done') return item.status === 'done';
    return false;
  });

  const renderCard = ({ item }) => (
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>学习</Text>
        <Text style={styles.subtitle}>共 {filteredContents.length} 项</Text>
      </View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabItem, activeTab === tab.key && styles.tabItemActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={filteredContents}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>暂无学习中的内容</Text>
            <Text style={styles.emptyDesc}>
              将内容标记为"学习中"后，会在这里显示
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
    paddingTop: 70,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    fontFamily: 'DM Serif Display',
    fontSize: 26,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 3,
    marginBottom: spacing.md,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabItemActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    ...typography.tag,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.textWhite,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    ...typography.h4,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyDesc: {
    ...typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});

export default LearningScreen;
