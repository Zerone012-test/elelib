import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import Toast, { useToast } from '../components/Toast';

/**
 * 通知设置页面
 * 在 App 内配置通知渠道和提醒规则，后端通过 n8n 自动发送通知
 */
function NotificationSettingsScreen() {
  const navigation = useNavigation();
  const toast = useToast();

  // 通知渠道
  const [channel, setChannel] = useState('bark');
  const [barkUrl, setBarkUrl] = useState('');
  const [wechatWebhook, setWechatWebhook] = useState('');
  const [dingtalkWebhook, setDingtalkWebhook] = useState('');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');

  // 提醒规则
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDays, setReminderDays] = useState('3');
  const [dailyReminder, setDailyReminder] = useState(false);
  const [dailyTime, setDailyTime] = useState('09:00');

  // 通知渠道配置
  const channels = [
    { key: 'bark', label: 'Bark（iOS推送）', desc: '最简单，下载 Bark App 即可' },
    { key: 'wechat', label: '企业微信', desc: '群机器人 Webhook 推送' },
    { key: 'dingtalk', label: '钉钉', desc: '自定义机器人推送' },
    { key: 'telegram', label: 'Telegram', desc: 'Bot 推送通知' },
  ];

  // 提醒间隔选项
  const intervalOptions = [
    { key: '1', label: '1天' },
    { key: '3', label: '3天' },
    { key: '7', label: '7天' },
    { key: '14', label: '14天' },
    { key: '30', label: '30天' },
  ];

  // 渲染渠道输入框
  const renderChannelInput = () => {
    switch (channel) {
      case 'bark':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bark 推送地址</Text>
            <TextInput
              style={styles.textInput}
              value={barkUrl}
              onChangeText={setBarkUrl}
              placeholder="https://api.day.app/your-key/"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <Text style={styles.inputHint}>
              下载 Bark App 后打开即可获取推送地址
            </Text>
          </View>
        );
      case 'wechat':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>企业微信 Webhook URL</Text>
            <TextInput
              style={styles.textInput}
              value={wechatWebhook}
              onChangeText={setWechatWebhook}
              placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=..."
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <Text style={styles.inputHint}>
              在企业微信群设置中添加机器人获取
            </Text>
          </View>
        );
      case 'dingtalk':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>钉钉 Webhook URL</Text>
            <TextInput
              style={styles.textInput}
              value={dingtalkWebhook}
              onChangeText={setDingtalkWebhook}
              placeholder="https://oapi.dingtalk.com/robot/send?access_token=..."
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <Text style={styles.inputHint}>
              在钉钉群设置中添加自定义机器人获取
            </Text>
          </View>
        );
      case 'telegram':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bot Token</Text>
            <TextInput
              style={styles.textInput}
              value={telegramToken}
              onChangeText={setTelegramToken}
              placeholder="123456:ABC-DEF..."
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>
              Chat ID
            </Text>
            <TextInput
              style={styles.textInput}
              value={telegramChatId}
              onChangeText={setTelegramChatId}
              placeholder="你的 Telegram Chat ID"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="number-pad"
            />
          </View>
        );
      default:
        return null;
    }
  };

  // 保存设置
  const handleSave = () => {
    // 验证必填项
    if (reminderEnabled) {
      if (channel === 'bark' && !barkUrl.trim()) {
        toast.show('请填写 Bark 推送地址', 'warning');
        return;
      }
      if (channel === 'wechat' && !wechatWebhook.trim()) {
        toast.show('请填写企业微信 Webhook URL', 'warning');
        return;
      }
      if (channel === 'dingtalk' && !dingtalkWebhook.trim()) {
        toast.show('请填写钉钉 Webhook URL', 'warning');
        return;
      }
      if (channel === 'telegram' && (!telegramToken.trim() || !telegramChatId.trim())) {
        toast.show('请填写 Bot Token 和 Chat ID', 'warning');
        return;
      }
    }

    // 构建配置
    const config = {
      channel,
      barkUrl: barkUrl.trim(),
      wechatWebhook: wechatWebhook.trim(),
      dingtalkWebhook: dingtalkWebhook.trim(),
      telegramToken: telegramToken.trim(),
      telegramChatId: telegramChatId.trim(),
      reminderEnabled,
      reminderDays: parseInt(reminderDays),
      dailyReminder,
      dailyTime,
    };

    // TODO: 调用后端保存配置
    console.log('通知配置:', config);

    toast.show('保存成功', 'success');
  };

  // 测试通知
  const handleTest = async () => {
    // 验证当前渠道配置
    let url = '';
    let body = {};

    switch (channel) {
      case 'bark':
        if (!barkUrl.trim()) {
          toast.show('请先填写 Bark 推送地址', 'warning');
          return;
        }
        url = barkUrl.trim();
        body = {
          title: '📚 elelib 测试通知',
          body: '通知配置成功！这是一条测试消息。',
          group: 'elelib',
        };
        break;
      case 'wechat':
        if (!wechatWebhook.trim()) {
          toast.show('请先填写企业微信 Webhook URL', 'warning');
          return;
        }
        url = wechatWebhook.trim();
        body = {
          msgtype: 'text',
          text: { content: '📚 elelib 测试通知\n通知配置成功！这是一条测试消息。' },
        };
        break;
      case 'dingtalk':
        if (!dingtalkWebhook.trim()) {
          toast.show('请先填写钉钉 Webhook URL', 'warning');
          return;
        }
        url = dingtalkWebhook.trim();
        body = {
          msgtype: 'text',
          text: { content: '📚 elelib 测试通知\n通知配置成功！这是一条测试消息。' },
        };
        break;
      case 'telegram':
        if (!telegramToken.trim() || !telegramChatId.trim()) {
          toast.show('请先填写 Bot Token 和 Chat ID', 'warning');
          return;
        }
        url = `https://api.telegram.org/bot${telegramToken.trim()}/sendMessage`;
        body = {
          chat_id: telegramChatId.trim(),
          text: '📚 elelib 测试通知\n通知配置成功！这是一条测试消息。',
        };
        break;
      default:
        return;
    }

    toast.show('正在发送...', 'info');

    try {
      let response;

      if (channel === 'bark') {
        // Bark 使用 GET 请求，消息拼在 URL 里
        const barkBase = barkUrl.trim().replace(/\/+$/, '');
        const barkUrlFull = `${barkBase}/${encodeURIComponent('📚 elelib 测试通知')}/${encodeURIComponent('通知配置成功！这是一条测试消息。')}?group=elelib`;
        response = await fetch(barkUrlFull, { method: 'GET' });
      } else {
        // 其他渠道使用 POST
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      }

      const result = await response.text();
      console.log('通知发送结果:', result);

      if (response.ok) {
        toast.show('测试通知已发送，请查看手机', 'success');
      } else {
        toast.show('发送失败: ' + result.substring(0, 50), 'error');
      }
    } catch (error) {
      toast.show('发送失败: ' + error.message, 'error');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 顶部栏 */}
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
          <Text style={styles.headerTitle}>通知设置</Text>
          <View style={styles.headerRight} />
        </View>

        {/* 通知总开关 */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>启用通知</Text>
              <Text style={styles.cardDesc}>开启后将根据规则自动发送学习提醒</Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.card}
            />
          </View>
        </View>

        {reminderEnabled ? (
          <>
            {/* 通知渠道选择 */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>通知渠道</Text>
              {channels.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.channelItem,
                    channel === item.key && styles.channelItemActive,
                  ]}
                  onPress={() => setChannel(item.key)}
                >
                  <View style={styles.channelRadio}>
                    <View
                      style={[
                        styles.radioOuter,
                        channel === item.key && styles.radioOuterActive,
                      ]}
                    >
                      {channel === item.key ? (
                        <View style={styles.radioInner} />
                      ) : null}
                    </View>
                  </View>
                  <View style={styles.channelInfo}>
                    <Text style={styles.channelLabel}>{item.label}</Text>
                    <Text style={styles.channelDesc}>{item.desc}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* 渠道配置输入 */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>渠道配置</Text>
              {renderChannelInput()}
            </View>

            {/* 提醒规则 */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>提醒规则</Text>

              {/* 提醒间隔 */}
              <View style={styles.cardRow}>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardLabel}>未学习提醒间隔</Text>
                  <Text style={styles.cardDesc}>
                    超过设定天数未学习的内容将收到提醒
                  </Text>
                </View>
              </View>
              <View style={styles.intervalRow}>
                {intervalOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.intervalChip,
                      reminderDays === opt.key && styles.intervalChipActive,
                    ]}
                    onPress={() => setReminderDays(opt.key)}
                  >
                    <Text
                      style={[
                        styles.intervalText,
                        reminderDays === opt.key && styles.intervalTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* 每日打卡提醒 */}
              <View style={[styles.cardRow, { marginTop: spacing.md }]}>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardLabel}>每日学习提醒</Text>
                  <Text style={styles.cardDesc}>
                    每天定时提醒你学习打卡
                  </Text>
                </View>
                <Switch
                  value={dailyReminder}
                  onValueChange={setDailyReminder}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  thumbColor={colors.card}
                />
              </View>

              {dailyReminder ? (
                <View style={styles.timeRow}>
                  <Text style={styles.timeLabel}>提醒时间</Text>
                  <TextInput
                    style={styles.timeInput}
                    value={dailyTime}
                    onChangeText={setDailyTime}
                    placeholder="09:00"
                    placeholderTextColor={colors.textTertiary}
                    maxLength={5}
                    keyboardType="number-pad"
                  />
                </View>
              ) : null}
            </View>

            {/* 操作按钮 */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>保存设置</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.testButton}
                onPress={handleTest}
              >
                <Text style={styles.testButtonText}>发送测试通知</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.disabledHint}>
            <Text style={styles.disabledHintText}>
              开启通知后可配置提醒渠道和规则
            </Text>
          </View>
        )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: 50,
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
  headerTitle: {
    ...typography.h3,
  },
  headerRight: {
    width: 40,
  },
  card: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  cardTitle: {
    ...typography.body,
    fontSize: 15,
    color: colors.textPrimary,
  },
  cardLabel: {
    ...typography.body,
    fontSize: 15,
    color: colors.textPrimary,
  },
  cardDesc: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: 2,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.xs,
  },
  channelItemActive: {
    backgroundColor: colors.accentLight,
  },
  channelRadio: {
    marginRight: spacing.sm,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: colors.accent,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  channelInfo: {
    flex: 1,
  },
  channelLabel: {
    ...typography.body,
    fontSize: 15,
    color: colors.textPrimary,
  },
  channelDesc: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: 2,
  },
  inputGroup: {
    marginTop: spacing.sm,
  },
  inputLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  textInput: {
    backgroundColor: colors.bg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 14,
  },
  inputHint: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
  intervalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  intervalChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  intervalChipActive: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  intervalText: {
    ...typography.tag,
    color: colors.textSecondary,
  },
  intervalTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  timeLabel: {
    ...typography.body,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  timeInput: {
    backgroundColor: colors.bg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
    width: 80,
    textAlign: 'center',
  },
  actions: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  saveButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  saveButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
    fontSize: 16,
  },
  testButton: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  testButtonText: {
    ...typography.bodyBold,
    color: colors.accent,
    fontSize: 16,
  },
  disabledHint: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  disabledHintText: {
    ...typography.caption,
    color: colors.textTertiary,
  },
});

export default NotificationSettingsScreen;
