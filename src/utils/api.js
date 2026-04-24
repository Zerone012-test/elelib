// API 基础配置
// ⚠️ 请将下面的 IP 改为你电脑的局域网 IP
// 获取方式：终端运行 ipconfig（Windows）或 ifconfig（Mac），找到 IPv4 地址
// 例如：192.168.1.100
const API_BASE = 'http://172.20.10.2:3000';  // ← 改成你的电脑IP

/**
 * AI 解析内容
 * @param {Object} params - { type: 'link'|'text', content: string, platform?: string }
 * @returns {Promise<Object>} 解析结果
 */
export async function parseContent(params) {
  try {
    const response = await fetch(`${API_BASE}/api/parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || '解析失败');
    }

    return data.data;
  } catch (error) {
    // 网络错误或服务器错误
    throw new Error(error.message || '网络连接失败，请检查后端服务是否启动');
  }
}

export default { parseContent };
