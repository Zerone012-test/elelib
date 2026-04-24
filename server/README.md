# elelib 后端服务

## 安装
npm install

## 配置
1. 复制 .env.example 为 .env
2. 填入你的 DeepSeek API Key（在 https://platform.deepseek.com/ 获取）

## 启动
npm start

服务将在 http://localhost:3000 启动

## API 接口

### POST /api/parse
AI 内容解析

请求体：
{
  "type": "link",      // "link" 或 "text"
  "content": "内容",
  "platform": "bilibili"  // 可选
}

响应：
{
  "success": true,
  "data": {
    "title": "标题",
    "summary": "摘要",
    "topics": ["主题词"],
    "tags": ["标签"],
    "contentType": "video",
    "category": "技术"
  }
}
