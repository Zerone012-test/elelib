import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

/**
 * 筛选栏组件
 * 横向滚动的筛选选项
 */
function FilterBar({
  filters = [],
  selectedFilter = 'all',
  onSelectFilter,
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {filters.map((filter) => {
        const isSelected = filter.key === selectedFilter;
        return (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterItem,
              isSelected && styles.filterItemSelected,
            ]}
            onPress={() => onSelectFilter(filter.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterText,
                isSelected && styles.filterTextSelected,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterItem: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
    borderWidth: 0,
    marginRight: spacing.sm,
  },
  filterItemSelected: {
    backgroundColor: colors.accent,
  },
  filterText: {
    ...typography.tag,
    color: colors.textSecondary,
  },
  filterTextSelected: {
    color: colors.textWhite,
  },
});

export default FilterBar;
