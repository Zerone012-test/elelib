import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useToast } from '../components/Toast';

// 模拟 AsyncStorage（如果不可用则使用内存存储）
let asyncStorageAvailable = false;
let AsyncStorage = null;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
  asyncStorageAvailable = true;
} catch (e) {
  // AsyncStorage 不可用，使用内存模拟
}

const memoryStore = {};

async function storeData(key, value) {
  try {
    const jsonValue = JSON.stringify(value);
    if (asyncStorageAvailable && AsyncStorage) {
      await AsyncStorage.setItem(key, jsonValue);
    } else {
      memoryStore[key] = jsonValue;
    }
  } catch (e) {
    memoryStore[key] = JSON.stringify(value);
  }
}

async function getData(key) {
  try {
    if (asyncStorageAvailable && AsyncStorage) {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } else {
      return memoryStore[key] != null ? JSON.parse(memoryStore[key]) : null;
    }
  } catch (e) {
    return memoryStore[key] != null ? JSON.parse(memoryStore[key]) : null;
  }
}

/**
 * 用户注册登录页
 * 支持手机号和邮箱两种注册/登录方式
 */
function AuthScreen() {
  const navigation = useNavigation();
  const toast = useToast();

  // 登录/注册切换
  const [mode, setMode] = useState('login'); // login | register
  // 手机/邮箱切换
  const [authType, setAuthType] = useState('phone'); // phone | email
  // 表单
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // 验证码倒计时
  const [countdown, setCountdown] = useState(0);
  const countdownRef = useRef(null);
  // 加载
  const [loading, setLoading] = useState(false);

  // 清理倒计时
  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  // 发送验证码
  const handleSendCode = () => {
    if (authType === 'phone') {
      if (!phone.trim()) {
        toast.show('请输入手机号', 'warning');
        return;
      }
      if (!/^1\d{10}$/.test(phone.trim())) {
        toast.show('请输入正确的手机号', 'warning');
        return;
      }
    }
    if (authType === 'email') {
      if (!email.trim()) {
        toast.show('请输入邮箱', 'warning');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        toast.show('请输入正确的邮箱地址', 'warning');
        return;
      }
    }

    // 模拟发送验证码
    toast.show('验证码已发送', 'success');
    setCountdown(60);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          countdownRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 提交
  const handleSubmit = async () => {
    // 验证手机号/邮箱
    if (authType === 'phone') {
      if (!phone.trim()) {
        toast.show('请输入手机号', 'warning');
        return;
      }
      if (!/^1\d{10}$/.test(phone.trim())) {
        toast.show('请输入正确的手机号', 'warning');
        return;
      }
    }
    if (authType === 'email') {
      if (!email.trim()) {
        toast.show('请输入邮箱', 'warning');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        toast.show('请输入正确的邮箱地址', 'warning');
        return;
      }
    }

    // 注册时验证验证码
    if (mode === 'register' && !verifyCode.trim()) {
      toast.show('请输入验证码', 'warning');
      return;
    }

    // 验证密码
    if (!password.trim()) {
      toast.show('请输入密码', 'warning');
      return;
    }
    if (password.length < 6) {
      toast.show('密码至少6位', 'warning');
      return;
    }

    // 注册时验证确认密码
    if (mode === 'register' && password !== confirmPassword) {
      toast.show('两次密码不一致', 'warning');
      return;
    }

    setLoading(true);

    // 模拟登录/注册
    setTimeout(async () => {
      setLoading(false);

      const account = authType === 'phone' ? phone.trim() : email.trim();
      const userInfo = {
        account,
        authType,
        nickname: mode === 'register' ? `用户${account.slice(-4)}` : undefined,
        loggedAt: new Date().toISOString(),
      };

      if (mode === 'register') {
        // 存储用户信息（模拟）
        await storeData('user_info', userInfo);
        await storeData('user_token', 'mock_token_' + Date.now());
        toast.show('注册成功', 'success');
      } else {
        await storeData('user_info', userInfo);
        await storeData('user_token', 'mock_token_' + Date.now());
        toast.show('登录成功', 'success');
      }

      setTimeout(() => {
        navigation.goBack();
      }, 500);
    }, 1200);
  };

  // 切换模式时清空表单
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setVerifyCode('');
    setConfirmPassword('');
  };

  // 切换认证方式时清空对应字段
  const handleAuthTypeChange = (newType) => {
    setAuthType(newType);
    setVerifyCode('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* 顶部返回按钮 */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <View style={styles.backArrow}>
                <View style={styles.backLine1} />
                <View style={styles.backLine2} />
              </View>
            </TouchableOpacity>
            <View style={styles.headerRight} />
          </View>

          {/* 品牌名 */}
          <View style={styles.brandSection}>
            <Text style={styles.brandName}>elelib</Text>
            <Text style={styles.brandDesc}>
              {mode === 'login' ? '欢迎回来' : '创建新账户'}
            </Text>
          </View>

          {/* 登录/注册切换 Tab */}
          <View style={styles.modeTabs}>
            <TouchableOpacity
              style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}
              onPress={() => handleModeChange('login')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'login' && styles.modeTabTextActive,
                ]}
              >
                登录
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeTab, mode === 'register' && styles.modeTabActive]}
              onPress={() => handleModeChange('register')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'register' && styles.modeTabTextActive,
                ]}
              >
                注册
              </Text>
            </TouchableOpacity>
          </View>

          {/* 手机/邮箱切换 */}
          <View style={styles.authTypeTabs}>
            <TouchableOpacity
              style={[
                styles.authTypeTab,
                authType === 'phone' && styles.authTypeTabActive,
              ]}
              onPress={() => handleAuthTypeChange('phone')}
            >
              <Text
                style={[
                  styles.authTypeTabText,
                  authType === 'phone' && styles.authTypeTabTextActive,
                ]}
              >
                手机号登录
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.authTypeTab,
                authType === 'email' && styles.authTypeTabActive,
              ]}
              onPress={() => handleAuthTypeChange('email')}
            >
              <Text
                style={[
                  styles.authTypeTabText,
                  authType === 'email' && styles.authTypeTabTextActive,
                ]}
              >
                邮箱登录
              </Text>
            </TouchableOpacity>
          </View>

          {/* 表单区域 */}
          <View style={styles.formCard}>
            {/* 手机号输入 */}
            {authType === 'phone' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>手机号</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="请输入手机号"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                  maxLength={11}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}

            {/* 邮箱输入 */}
            {authType === 'email' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>邮箱</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="请输入邮箱地址"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}

            {/* 验证码（仅注册时显示） */}
            {mode === 'register' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>验证码</Text>
                <View style={styles.codeRow}>
                  <TextInput
                    style={[styles.fieldInput, styles.codeInput]}
                    value={verifyCode}
                    onChangeText={setVerifyCode}
                    placeholder="请输入验证码"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={[
                      styles.codeButton,
                      countdown > 0 && styles.codeButtonDisabled,
                    ]}
                    onPress={handleSendCode}
                    disabled={countdown > 0}
                  >
                    <Text
                      style={[
                        styles.codeButtonText,
                        countdown > 0 && styles.codeButtonTextDisabled,
                      ]}
                    >
                      {countdown > 0 ? `${countdown}s` : '获取验证码'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* 密码输入 */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>密码</Text>
              <TextInput
                style={styles.fieldInput}
                value={password}
                onChangeText={setPassword}
                placeholder="请输入密码"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* 确认密码（仅注册时显示） */}
            {mode === 'register' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>确认密码</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="请再次输入密码"
                  placeholderTextColor={colors.textTertiary}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}
          </View>

          {/* 提交按钮 */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {loading
                ? '请稍候...'
                : mode === 'login'
                  ? '登录'
                  : '注册'}
            </Text>
          </TouchableOpacity>

          {/* 底部提示 */}
          <View style={styles.footer}>
            {mode === 'login' ? (
              <Text style={styles.footerText}>
                还没有账户？{' '}
                <Text
                  style={styles.footerLink}
                  onPress={() => handleModeChange('register')}
                >
                  立即注册
                </Text>
              </Text>
            ) : (
              <Text style={styles.footerText}>
                已有账户？{' '}
                <Text
                  style={styles.footerLink}
                  onPress={() => handleModeChange('login')}
                >
                  立即登录
                </Text>
              </Text>
            )}
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: 70,
    paddingBottom: spacing.sm,
  },
  backButton: {
    padding: spacing.sm,
  },
  backArrow: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backLine1: {
    width: 10,
    height: 2,
    backgroundColor: colors.textPrimary,
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
    borderRadius: 1,
  },
  backLine2: {
    width: 10,
    height: 2,
    backgroundColor: colors.textPrimary,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1,
  },
  headerRight: {
    width: 40,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  brandName: {
    fontFamily: 'DM Serif Display',
    fontSize: 36,
    color: colors.accent,
    marginBottom: spacing.xs,
    letterSpacing: 1,
  },
  brandDesc: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 16,
  },
  // 登录/注册 Tab
  modeTabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 3,
    marginBottom: spacing.md,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeTabActive: {
    backgroundColor: colors.primary,
  },
  modeTabText: {
    ...typography.body,
    fontSize: 15,
    color: colors.textSecondary,
  },
  modeTabTextActive: {
    color: colors.textWhite,
    fontWeight: '600',
  },
  // 手机/邮箱 Tab
  authTypeTabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  authTypeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  authTypeTabActive: {
    borderBottomColor: colors.accent,
  },
  authTypeTabText: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  authTypeTabTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  // 表单卡片
  formCard: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldGroup: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  fieldInput: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 15,
  },
  // 验证码行
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeInput: {
    flex: 1,
    marginRight: spacing.sm,
  },
  codeButton: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minWidth: 110,
    alignItems: 'center',
  },
  codeButtonDisabled: {
    backgroundColor: colors.border,
  },
  codeButtonText: {
    ...typography.captionBold,
    color: colors.textWhite,
    fontSize: 13,
  },
  codeButtonTextDisabled: {
    color: colors.textSecondary,
  },
  // 提交按钮
  submitButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.lg,
    marginHorizontal: spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
    fontSize: 16,
  },
  // 底部
  footer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footerLink: {
    ...typography.captionBold,
    color: colors.accent,
  },
});

export default AuthScreen;
