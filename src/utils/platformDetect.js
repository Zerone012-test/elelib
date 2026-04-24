/**
 * 平台URL识别工具
 * 根据URL判断内容来源平台
 * @param {string} url - 待识别的URL
 * @returns {{ platform: string|null, id: string|null }} 平台标识和内容ID
 */
export function detectPlatform(url) {
  if (!url || typeof url !== 'string') {
    return { platform: null, id: null };
  }

  // B站视频链接识别
  const bilibiliPatterns = [
    /bilibili\.com\/video\/(BV[\w]+)/i,
    /bilibili\.com\/video\/(av\d+)/i,
    /b23\.tv\/(\w+)/i,
  ];

  for (const pattern of bilibiliPatterns) {
    const match = url.match(pattern);
    if (match) {
      return { platform: 'bilibili', id: match[1] };
    }
  }

  // 豆瓣链接识别
  const doubanPatterns = [
    /douban\.com\/subject\/(\d+)/i,
    /douban\.com\/movie\/subject\/(\d+)/i,
    /douban\.com\/book\/subject\/(\d+)/i,
    /douban\.com\/note\/(\d+)/i,
    /douban\.com\/review\/(\d+)/i,
    /douban\.com\/doubanapp\/subject\/(\d+)/i,
    /douban\.com\/doubanapp\/note\/(\d+)/i,
    /douban\.com\/doubanapp\/review\/(\d+)/i,
  ];

  for (const pattern of doubanPatterns) {
    const match = url.match(pattern);
    if (match) {
      return { platform: 'douban', id: match[1] };
    }
  }

  // 通用豆瓣链接匹配（兜底）
  if (/douban\.com/i.test(url)) {
    return { platform: 'douban', id: null };
  }

  // 未识别的平台
  return { platform: null, id: null };
}

/**
 * 获取平台显示名称
 * @param {string} platform - 平台标识
 * @returns {string} 平台中文名称
 */
export function getPlatformName(platform) {
  const names = {
    bilibili: 'B站',
    douban: '豆瓣',
  };
  return names[platform] || '未知平台';
}

/**
 * 获取平台图标颜色
 * @param {string} platform - 平台标识
 * @returns {string} 颜色值
 */
export function getPlatformColor(platform) {
  const colors = {
    bilibili: '#FB7299',
    douban: '#00B51D',
  };
  return colors[platform] || '#8E8EA0';
}

export default { detectPlatform, getPlatformName, getPlatformColor };
