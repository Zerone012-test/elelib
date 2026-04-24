import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

// 导入页面
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import AddContentScreen from '../screens/AddContentScreen';
import ContentDetailScreen from '../screens/ContentDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LearningScreen from '../screens/LearningScreen';
import AuthScreen from '../screens/AuthScreen';
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';

// 导入Context
import { ContentProvider } from '../context/ContentContext';
import { ToastProvider } from '../components/Toast';

// 创建导航器
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/**
 * 自定义中间添加按钮
 */
function AddButton({ onPress }) {
  return (
    <TouchableOpacity
      style={styles.addButton}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.addIconContainer}>
        <View style={styles.addLineH} />
        <View style={styles.addLineV} />
      </View>
    </TouchableOpacity>
  );
}

/**
 * Tab图标组件
 */
function TabIcon({ name, focused }) {
  const iconConfigs = {
    Home: {
      active: (
        <View style={styles.iconActive}>
          <View style={styles.homeIcon} />
          <View style={styles.iconDot} />
        </View>
      ),
      inactive: <View style={styles.homeIconInactive} />,
    },
    Search: {
      active: (
        <View style={styles.iconActive}>
          <View style={styles.searchIconActive}>
            <View style={styles.searchCircleActive} />
            <View style={styles.searchLineActive} />
          </View>
          <View style={styles.iconDot} />
        </View>
      ),
      inactive: (
        <View style={styles.searchIconInactive}>
          <View style={styles.searchCircleInactive} />
          <View style={styles.searchLineInactive} />
        </View>
      ),
    },
    Learning: {
      active: (
        <View style={styles.iconActive}>
          <View style={styles.bookIconActive}>
            <View style={styles.bookLeftPageActive} />
            <View style={styles.bookRightPageActive} />
            <View style={styles.bookSpineActive} />
          </View>
          <View style={styles.iconDot} />
        </View>
      ),
      inactive: (
        <View style={styles.bookIconInactive}>
          <View style={styles.bookLeftPageInactive} />
          <View style={styles.bookRightPageInactive} />
          <View style={styles.bookSpineInactive} />
        </View>
      ),
    },
    Profile: {
      active: (
        <View style={styles.iconActive}>
          <View style={styles.profileIcon} />
          <View style={styles.iconDot} />
        </View>
      ),
      inactive: <View style={styles.profileIconInactive} />,
    },
  };

  const config = iconConfigs[name];
  return focused ? config.active : config.inactive;
}

/**
 * 底部Tab导航配置
 */
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Home" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarLabel: '搜索',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Search" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Add"
        component={AddContentScreen}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: () => null,
          tabBarButton: (props) => (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <AddButton onPress={props.onPress} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Learning"
        component={LearningScreen}
        options={{
          tabBarLabel: '学习',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Learning" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * 根导航器
 * 包含Tab导航和Stack导航（内容详情页）
 */
function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="ContentDetail"
        component={ContentDetailScreen}
        options={{
          headerShown: true,
          title: '内容详情',
          headerTintColor: colors.textPrimary,
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTitleStyle: {
            ...typography.h4,
          },
        }}
      />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          headerShown: true,
          title: '通知设置',
          headerTintColor: colors.textPrimary,
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTitleStyle: {
            ...typography.h4,
          },
        }}
      />
      <Stack.Screen
        name="Auth"
        component={AuthScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

/**
 * App根组件
 */
function App() {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <ContentProvider>
          <NavigationContainer
          theme={{
            dark: false,
            colors: {
              primary: colors.primary,
              background: colors.background,
              card: colors.card,
              text: colors.textPrimary,
              border: colors.border,
              notification: colors.danger,
            },
            fonts: {
              regular: {
                fontFamily: 'System',
                fontWeight: '400',
              },
              medium: {
                fontFamily: 'System',
                fontWeight: '500',
              },
              bold: {
                fontFamily: 'System',
                fontWeight: '600',
              },
              heavy: {
                fontFamily: 'System',
                fontWeight: '700',
              },
            },
          }}
        >
          <RootNavigator />
            </NavigationContainer>
          </ContentProvider>
        </ToastProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderLight,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 8,
  },
  tabLabel: {
    ...typography.small,
    marginTop: 2,
  },
  addButton: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  addIconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addLineH: {
    width: 16,
    height: 2.5,
    backgroundColor: colors.textWhite,
    borderRadius: 1,
    position: 'absolute',
  },
  addLineV: {
    width: 2.5,
    height: 16,
    backgroundColor: colors.textWhite,
    borderRadius: 1,
    position: 'absolute',
  },
  iconActive: {
    alignItems: 'center',
  },
  iconDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 2,
  },
  // 首页图标 - 简化的房子形状
  homeIcon: {
    width: 20,
    height: 16,
    backgroundColor: colors.accent,
    borderRadius: 2,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  homeIconInactive: {
    width: 20,
    height: 16,
    backgroundColor: colors.textTertiary,
    borderRadius: 2,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  // 搜索图标
  searchIconActive: {
    width: 16,
    height: 16,
    position: 'relative',
  },
  searchCircleActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  searchLineActive: {
    width: 2,
    height: 5,
    backgroundColor: colors.accent,
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  searchIconInactive: {
    width: 16,
    height: 16,
    position: 'relative',
  },
  searchCircleInactive: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textTertiary,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  searchLineInactive: {
    width: 2,
    height: 5,
    backgroundColor: colors.textTertiary,
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  // 学习图标 - 打开的书本形状
  bookIconActive: {
    width: 20,
    height: 16,
    flexDirection: 'row',
    position: 'relative',
  },
  bookLeftPageActive: {
    width: 9,
    height: 14,
    backgroundColor: colors.accent,
    borderRadius: 2,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    position: 'absolute',
    top: 1,
    left: 0,
    transform: [{ rotate: '-5deg' }],
  },
  bookRightPageActive: {
    width: 9,
    height: 14,
    backgroundColor: colors.accent,
    borderRadius: 2,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    position: 'absolute',
    top: 1,
    right: 0,
    transform: [{ rotate: '5deg' }],
  },
  bookSpineActive: {
    width: 2,
    height: 16,
    backgroundColor: colors.accent,
    position: 'absolute',
    top: 0,
    left: 9,
  },
  bookIconInactive: {
    width: 20,
    height: 16,
    flexDirection: 'row',
    position: 'relative',
  },
  bookLeftPageInactive: {
    width: 9,
    height: 14,
    backgroundColor: colors.textTertiary,
    borderRadius: 2,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    position: 'absolute',
    top: 1,
    left: 0,
    transform: [{ rotate: '-5deg' }],
  },
  bookRightPageInactive: {
    width: 9,
    height: 14,
    backgroundColor: colors.textTertiary,
    borderRadius: 2,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    position: 'absolute',
    top: 1,
    right: 0,
    transform: [{ rotate: '5deg' }],
  },
  bookSpineInactive: {
    width: 2,
    height: 16,
    backgroundColor: colors.textTertiary,
    position: 'absolute',
    top: 0,
    left: 9,
  },
  // 个人中心图标 - 简化的人形
  profileIcon: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  profileIconInactive: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.textTertiary,
  },
});

export default App;
