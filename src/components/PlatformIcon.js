import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';

/**
 * 平台图标组件
 * 根据平台类型显示对应图标和颜色
 */
function PlatformIcon({ platform, size = 16 }) {
  // 未识别平台不显示
  if (!platform) {
    return null;
  }

  const getPlatformConfig = () => {
    switch (platform) {
      case 'bilibili':
        return {
          color: colors.bilibili,
          label: 'B',
          bgColor: 'rgba(251, 114, 153, 0.12)',
        };
      case 'douban':
        return {
          color: colors.douban,
          label: '豆',
          bgColor: 'rgba(0, 181, 29, 0.12)',
        };
      default:
        return {
          color: colors.textTertiary,
          label: '?',
          bgColor: colors.borderLight,
        };
    }
  };

  const config = getPlatformConfig();
  const fontSize = Math.max(size * 0.55, 8);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: config.bgColor,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: config.color,
            fontSize: fontSize,
          },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontWeight: '700',
  },
});

export default PlatformIcon;
