import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import { useContent, ActionTypes } from '../context/ContentContext';
import { detectPlatform, getPlatformName } from '../utils/platformDetect';
import { parseContent } from '../utils/api';
import { contentTypes, semanticCategories, textContentTypes } from '../data/mockData';
import TagChip from '../components/TagChip';
import PlatformIcon from '../components/PlatformIcon';
import Toast, { useToast } from '../components/Toast';

/**
 * 添加内容页
 * 支持链接输入和文本输入两种模式
 */
function AddContentScreen() {
  const navigation = useNavigation();
  const { dispatch } = useContent();
  const toast = useToast();

  // 输入模式：link 或 text
  const [inputMode, setInputMode] = useState('link');

  // 链接模式状态
  const [linkInput, setLinkInput] = useState('');
  const [platformInfo, setPlatformInfo] = useState(null);

  // 文本模式状态
  const [textInput, setTextInput] = useState('');

  // AI解析结果
  const [showPreview, setShowPreview] = useState(false);
  const [parsedTitle, setParsedTitle] = useState('');
  const [parsedSummary, setParsedSummary] = useState('');
  const [parsedTopics, setParsedTopics] = useState([]);
  const [parsedTags, setParsedTags] = useState([]);
  const [selectedContentType, setSelectedContentType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // 学习设置
  const [needLearning, setNeedLearning] = useState(true);
  const [needNotification, setNeedNotification] = useState(false);

  // AI 解析加载状态
  const [parsing, setParsing] = useState(false);

  // 处理链接输入变化
  const handleLinkChange = (text) => {
    setLinkInput(text);
    const info = detectPlatform(text);
    setPlatformInfo(info);
  };

  // AI智能解析
  const handleParse = async () => {
    if (inputMode === 'link' && !linkInput.trim()) {
      toast.show('请输入链接', 'warning');
      return;
    }
    if (inputMode === 'text' && !textInput.trim()) {
      toast.show('请输入文本内容', 'warning');
      return;
    }

    // 设置加载状态
    setParsing(true);

    try {
      const content = inputMode === 'link' ? linkInput.trim() : textInput.trim();
      const result = await parseContent({
        type: inputMode,
        content: content,
        platform: platformInfo?.platform || null,
      });

      // 填充解析结果
      setParsedTitle(result.title || '');
      setParsedSummary(result.summary || '');
      setParsedTopics(result.topics || []);
      setParsedTags(result.tags || []);
      setSelectedContentType(result.contentType || '');
      setSelectedCategory(result.category || '');
      setShowPreview(true);
      toast.show('解析完成', 'success');
    } catch (error) {
      toast.show(error.message || '解析失败，请重试', 'error');
    } finally {
      setParsing(false);
    }
  };

  // 删除主题词
  const removeTopic = (index) => {
    setParsedTopics(parsedTopics.filter((_, i) => i !== index));
  };

  // 删除标签
  const removeTag = (index) => {
    setParsedTags(parsedTags.filter((_, i) => i !== index));
  };

  // 保存内容
  const handleSave = () => {
    if (!parsedTitle.trim()) {
      toast.show('请输入标题', 'warning');
      return;
    }

    const newContent = {
      title: parsedTitle,
      summary: parsedSummary,
      topics: parsedTopics,
      tags: parsedTags,
      platform: platformInfo?.platform || null,
      platformId: platformInfo?.id || null,
      url: linkInput,
      contentType: selectedContentType,
      semanticCategory: selectedCategory,
      status: needLearning ? 'learning' : 'unread',
      needLearning: needLearning,
      needNotification: needLearning ? needNotification : false,
      originalText: inputMode === 'text' ? textInput : '',
      addDetail: inputMode === 'link' ? '从链接添加' : '手动输入文本',
    };

    dispatch({
      type: ActionTypes.ADD_CONTENT,
      payload: newContent,
    });

    toast.show('保存成功', 'success');

    // 重置表单并返回首页
    setTimeout(() => {
      setInputMode('link');
      setLinkInput('');
      setTextInput('');
      setPlatformInfo(null);
      setShowPreview(false);
      setParsedTitle('');
      setParsedSummary('');
      setParsedTopics([]);
      setParsedTags([]);
      setSelectedContentType('');
      setSelectedCategory('');
      setNeedLearning(true);
      setNeedNotification(false);
      navigation.navigate('Home');
    }, 500);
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
          {/* 顶部标题 */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('Home')}
            >
              <View style={styles.backArrow}>
                <View style={styles.backLine1} />
                <View style={styles.backLine2} />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>添加内容</Text>
            <View style={styles.headerRight} />
          </View>

          {/* 输入模式切换 */}
          <View style={styles.modeTabs}>
            <TouchableOpacity
              style={[
                styles.modeTab,
                inputMode === 'link' && styles.modeTabActive,
              ]}
              onPress={() => setInputMode('link')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  inputMode === 'link' && styles.modeTabTextActive,
                ]}
              >
                链接输入
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeTab,
                inputMode === 'text' && styles.modeTabActive,
              ]}
              onPress={() => setInputMode('text')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  inputMode === 'text' && styles.modeTabTextActive,
                ]}
              >
                文本输入
              </Text>
            </TouchableOpacity>
          </View>

          {/* 链接模式 */}
          {inputMode === 'link' ? (
            <View style={styles.inputSection}>
              <TextInput
                style={styles.linkInput}
                value={linkInput}
                onChangeText={handleLinkChange}
                placeholder="粘贴链接地址..."
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />

              {/* 平台识别显示 */}
              {platformInfo?.platform ? (
                <View style={styles.platformInfo}>
                  <PlatformIcon platform={platformInfo.platform} size={18} />
                  <Text style={styles.platformText}>
                    已识别为 {getPlatformName(platformInfo.platform)} 内容
                    {platformInfo.id ? ` (ID: ${platformInfo.id})` : ''}
                  </Text>
                </View>
              ) : linkInput.length > 5 ? (
                <View style={styles.platformInfo}>
                  <Text style={styles.platformTextUnknown}>
                    未识别平台，将作为通用链接保存
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.parseButton, parsing && styles.parseButtonDisabled]}
                onPress={handleParse}
                disabled={parsing}
              >
                <Text style={styles.parseButtonText}>
                  {parsing ? '解析中...' : 'AI 智能解析'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* 文本模式 */
            <View style={styles.inputSection}>
              <TextInput
                style={styles.textInput}
                value={textInput}
                onChangeText={setTextInput}
                placeholder="输入或粘贴文本内容..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                maxLength={5000}
              />
              <View style={styles.charCount}>
                <Text style={styles.charCountText}>
                  {textInput.length} / 5000
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.parseButton, parsing && styles.parseButtonDisabled]}
                onPress={handleParse}
                disabled={parsing}
              >
                <Text style={styles.parseButtonText}>
                  {parsing ? '解析中...' : 'AI 智能解析'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* AI解析结果预览 */}
          {showPreview ? (
            <View style={styles.previewSection}>
              <Text style={styles.previewTitle}>解析结果</Text>

              {/* 可编辑标题 */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>标题</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={parsedTitle}
                  onChangeText={setParsedTitle}
                  placeholder="输入标题..."
                  placeholderTextColor={colors.textTertiary}
                />
              </View>

              {/* 可编辑摘要 */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>摘要</Text>
                <TextInput
                  style={[styles.fieldInput, styles.fieldInputMultiline]}
                  value={parsedSummary}
                  onChangeText={setParsedSummary}
                  placeholder="输入摘要..."
                  placeholderTextColor={colors.textTertiary}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {/* 主题词chips */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>主题词</Text>
                <View style={styles.chipsRow}>
                  {parsedTopics.map((topic, index) => (
                    <TagChip
                      key={index}
                      label={topic}
                      selected
                      color={colors.accent}
                      onRemove={() => removeTopic(index)}
                    />
                  ))}
                </View>
              </View>

              {/* 标签chips */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>标签</Text>
                <View style={styles.chipsRow}>
                  {parsedTags.map((tag, index) => (
                    <TagChip
                      key={index}
                      label={tag}
                      selected
                      color={colors.accent}
                      onRemove={() => removeTag(index)}
                    />
                  ))}
                </View>
              </View>

              {/* 内容类型选择 */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>内容类型</Text>
                <View style={styles.chipsRow}>
                  {(inputMode === 'text' ? textContentTypes : contentTypes).map((type) => (
                    <TagChip
                      key={type.key}
                      label={type.label}
                      selected={selectedContentType === type.key}
                      onPress={() => setSelectedContentType(type.key)}
                    />
                  ))}
                </View>
              </View>

              {/* 语义分类选择 */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>语义分类</Text>
                <View style={styles.chipsRow}>
                  {semanticCategories.map((cat) => (
                    <TagChip
                      key={cat.key}
                      label={cat.label}
                      selected={selectedCategory === cat.key}
                      onPress={() => setSelectedCategory(cat.key)}
                    />
                  ))}
                </View>
              </View>

              {/* 学习设置 */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>学习设置</Text>
                <View style={styles.settingRow}>
                  <Text style={styles.settingLabel}>需要学习</Text>
                  <Switch
                    value={needLearning}
                    onValueChange={setNeedLearning}
                    trackColor={{ false: colors.border, true: colors.accent }}
                    thumbColor={colors.card}
                  />
                </View>
                {needLearning ? (
                  <View style={[styles.settingRow, { marginTop: spacing.sm }]}>
                    <View style={styles.settingInfo}>
                      <Text style={styles.settingLabel}>学习提醒</Text>
                      <Text style={styles.settingDesc}>根据未学习时长自动提醒</Text>
                    </View>
                    <Switch
                      value={needNotification}
                      onValueChange={setNeedNotification}
                      trackColor={{ false: colors.border, true: colors.accent }}
                      thumbColor={colors.card}
                    />
                  </View>
                ) : null}
              </View>

              {/* 保存按钮 */}
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>保存内容</Text>
              </TouchableOpacity>
            </View>
          ) : null}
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
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeTabActive: {
    backgroundColor: colors.primary,
  },
  modeTabText: {
    ...typography.tag,
    color: colors.textSecondary,
  },
  modeTabTextActive: {
    color: colors.textWhite,
    fontWeight: '600',
  },
  inputSection: {
    marginHorizontal: spacing.md,
  },
  linkInput: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
  },
  platformInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  platformText: {
    ...typography.caption,
    color: colors.accent,
    marginLeft: spacing.sm,
  },
  platformTextUnknown: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  textInput: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
    minHeight: 160,
  },
  charCount: {
    alignItems: 'flex-end',
    marginTop: spacing.xs,
    marginRight: spacing.sm,
  },
  charCountText: {
    ...typography.small,
    color: colors.textTertiary,
  },
  parseButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  parseButtonDisabled: {
    opacity: 0.6,
  },
  parseButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
    fontSize: 16,
  },
  previewSection: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewTitle: {
    ...typography.h4,
    marginBottom: spacing.md,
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
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
  },
  fieldInputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  settingInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  settingLabel: {
    ...typography.body,
    fontSize: 15,
    color: colors.textPrimary,
  },
  settingDesc: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: 2,
  },
  saveButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  saveButtonText: {
    ...typography.bodyBold,
    color: colors.textWhite,
    fontSize: 16,
  },
});

export default AddContentScreen;
