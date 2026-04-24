import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

// Toast Context
const ToastContext = createContext(null);

// Toast类型配置
const TOAST_TYPES = {
  success: { icon: '✓' },
  error: { icon: '✕' },
  info: { icon: 'i' },
  warning: { icon: '!' },
};

/**
 * Toast Provider组件
 * 包裹在App根组件外层，提供全局Toast功能
 */
export function ToastProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState('info');
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const show = useCallback((msg, toastType = 'info', duration = 2000) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setMessage(msg);
    setType(toastType);
    setVisible(true);

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    timerRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setVisible(false);
      });
    }, duration);
  }, []);

  const contextValue = useRef({ show }).current;

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {visible ? (
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ translateY }],
              opacity,
            },
          ]}
          pointerEvents="none"
        >
          <View style={styles.toast}>
            <Text style={styles.icon}>
              {(TOAST_TYPES[type] || TOAST_TYPES.info).icon}
            </Text>
            <Text style={styles.message}>{message}</Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

/**
 * 显示Toast提示
 * @param {string} message - 提示消息
 * @param {string} type - 类型: success/error/info/warning
 * @param {number} duration - 显示时长(ms)
 */
export function showToast(message, type = 'info', duration = 2000) {
  // 这个函数在Provider外部调用时无效
  // 请使用 useToast() hook 代替
  console.warn('showToast 应在 ToastProvider 内部通过 useToast() 调用');
}

/**
 * useToast Hook
 * 在组件内使用: const { show } = useToast();
 * 调用方式: show('提示信息', 'success');
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast 必须在 ToastProvider 内部使用');
  }
  return context;
}

/**
 * 兼容旧代码的Toast组件
 * @deprecated 请使用 ToastProvider + useToast() 代替
 */
function Toast() {
  return null;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md + spacing.sm,
    paddingVertical: spacing.sm + spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.primary,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  icon: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  message: {
    ...typography.body,
    color: colors.textWhite,
    fontSize: 14,
  },
});

export default Toast;
