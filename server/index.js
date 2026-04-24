const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

// 加载环境变量（简易实现，不依赖 dotenv）
function loadEnv() {
  const fs = require('fs');
  const path = require('path');
  const envPath = path.join(__dirname, '.env');
  try {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) return;
      const key = trimmed.substring(0, eqIndex).trim();
      const value = trimmed.substring(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    });
  } catch (err) {
    console.warn('未找到 .env 文件，将使用系统环境变量');
  }
}

loadEnv();

const app = express();
const PORT = process.env.PORT || 3000;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

// 中间件
app.use(cors());
app.use(express.json());

// ========== DeepSeek API 调用 ==========

/**
 * 调用 DeepSeek Chat API
 * @param {string} userPrompt - 用户 prompt
 * @returns {Promise<Object>} 解析后的 JSON 结果
 */
async function callDeepSeekAPI(userPrompt) {
  if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY === 'sk-your-key-here') {
    throw new Error('DeepSeek API Key 未配置，请在 .env 文件中设置 DEEPSEEK_API_KEY');
  }

  const systemPrompt = '你是一个内容分析助手。用户会给你一段内容（可能是链接或文本），你需要分析并提取结构化信息。请严格以JSON格式返回，不要有任何其他文字。';

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API 调用失败 (${response.status}): ${errorText}`);
  }

  const data = await response.json();

  // 提取回复内容
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('DeepSeek API 返回了空内容');
  }

  // 解析 JSON
  try {
    return JSON.parse(content);
  } catch (parseErr) {
    throw new Error(`JSON 解析失败: ${parseErr.message}。原始内容: ${content.substring(0, 200)}`);
  }
}

// ========== 简易网页抓取 ==========

/**
 * 简易抓取网页标题和描述
 * @param {string} url - 网页链接
 * @returns {Promise<{title: string, description: string}>}
 */
async function fetchWebPageInfo(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 10000,
    });

    if (!response.ok) {
      return { title: '', description: '' };
    }

    const html = await response.text();

    // 提取 title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';

    // 提取 meta description
    const descMatch = html.match(/<meta[^>]*name\s*=\s*["']description["'][^>]*content\s*=\s*["']([\s\S]*?)["'][^>]*\/?>/i)
      || html.match(/<meta[^>]*content\s*=\s*["']([\s\S]*?)["'][^>]*name\s*=\s*["']description["'][^>]*\/?>/i);
    const description = descMatch ? descMatch[1].trim() : '';

    return { title, description };
  } catch (err) {
    console.warn('网页抓取失败:', err.message);
    return { title: '', description: '' };
  }
}

// ========== Prompt 构建 ==========

/**
 * 构建链接解析 prompt
 */
function buildLinkPrompt(content, platform, pageInfo) {
  let prompt = `请分析以下链接内容，提取结构化信息：
链接：${content}
平台：${platform || '未知'}`;

  if (pageInfo?.title) {
    prompt += `\n网页标题：${pageInfo.title}`;
  }
  if (pageInfo?.description) {
    prompt += `\n网页描述：${pageInfo.description}`;
  }

  prompt += `

请返回以下JSON格式：
{
  "title": "内容标题",
  "summary": "100-200字的内容摘要",
  "topics": ["主题词1", "主题词2", "主题词3"],
  "tags": ["标签1", "标签2", "标签3"],
  "contentType": "video/article/book/podcast/course/other 中的一个",
  "category": "技术/心理学/自我提升/社会/经济/科学/艺术/历史/其他 中的一个"
}`;

  return prompt;
}

/**
 * 构建文本解析 prompt
 */
function buildTextPrompt(content) {
  return `请分析以下用户输入的文本，提取结构化信息：
${content}

请返回以下JSON格式：
{
  "title": "根据内容生成的简短标题（10-20字）",
  "summary": "100-200字的内容摘要",
  "topics": ["主题词1", "主题词2"],
  "tags": ["标签1", "标签2"],
  "contentType": "inspiration/essay/comment/fragment/note/thought 中的一个",
  "category": "技术/心理学/自我提升/社会/经济/科学/艺术/历史/其他 中的一个"
}`;
}

// ========== API 路由 ==========

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    deepseekConfigured: !!(DEEPSEEK_API_KEY && DEEPSEEK_API_KEY !== 'sk-your-key-here'),
  });
});

// AI 内容解析
app.post('/api/parse', async (req, res) => {
  try {
    const { type, content, platform } = req.body;

    // 参数校验
    if (!type || !content || !content.trim()) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数：type 和 content',
      });
    }

    if (!['link', 'text'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'type 必须是 "link" 或 "text"',
      });
    }

    let prompt;
    let pageInfo = null;

    if (type === 'link') {
      // 尝试抓取网页信息
      pageInfo = await fetchWebPageInfo(content.trim());
      prompt = buildLinkPrompt(content.trim(), platform, pageInfo);
    } else {
      prompt = buildTextPrompt(content.trim());
    }

    // 调用 DeepSeek API
    const result = await callDeepSeekAPI(prompt);

    // 返回解析结果
    res.json({
      success: true,
      data: {
        title: result.title || '',
        summary: result.summary || '',
        topics: result.topics || [],
        tags: result.tags || [],
        contentType: result.contentType || '',
        category: result.category || '',
      },
    });
  } catch (error) {
    console.error('解析失败:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || '服务器内部错误',
    });
  }
});

// ========== 启动服务器 ==========

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=================================`);
  console.log(`  elelib 后端服务已启动`);
  console.log(`  本地: http://localhost:${PORT}`);
  console.log(`  局域网: http://0.0.0.0:${PORT}`);
  console.log(`  API Key: ${DEEPSEEK_API_KEY && DEEPSEEK_API_KEY !== 'sk-your-key-here' ? '已配置' : '未配置'}`);
  console.log(`=================================`);
});
