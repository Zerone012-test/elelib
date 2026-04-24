# elelib — 你的智能学习内容管理助手

一个基于 React Native + Expo 构建的移动应用，帮助你收藏、整理、学习和管理各类内容（文章、视频、书籍、播客等）。

## 核心功能

- **智能内容解析**：粘贴链接或输入文本，AI（DeepSeek）自动提取标题、摘要、标签、分类
- **多平台内容识别**：自动识别 B站、豆瓣、微信公众号、知乎等平台来源
- **学习管理**：标记需要学习的内容，跟踪学习状态（待学习/学习中/已完成）
- **学习打卡**：每日学习打卡，记录学习轨迹
- **学习日志**：为每条内容添加学习记录和备注
- **智能搜索**：按关键词、标签、平台、学习状态多维度筛选
- **通知提醒**：支持 Bark/企业微信/钉钉/Telegram 推送学习提醒
- **n8n 自动化**：基于 Docker 部署的自动化通知工作流
- **用户系统**：支持手机号/邮箱注册登录

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端 | React Native + Expo |
| 后端 | Node.js + Express |
| AI | DeepSeek API |
| 自动化 | n8n（Docker） |
| 通知 | Bark / 企业微信 / 钉钉 / Telegram |

## 项目结构

```
elelib-app/
├── src/
│   ├── components/       # 通用组件
│   ├── screens/          # 页面
│   ├── navigation/       # 导航配置
│   ├── context/          # 状态管理
│   ├── theme/            # 主题配置
│   ├── utils/            # 工具函数
│   └── data/             # 数据
├── server/               # 后端服务
│   ├── index.js          # Express 服务
│   ├── .env              # 环境变量
│   └── package.json
├── n8n/                  # 通知自动化
│   ├── docker-compose.yml
│   └── elelib-notification-workflow.json
├── app.json
└── package.json
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9
- Docker Desktop（n8n 通知服务）
- Expo Go（手机端）
- DeepSeek API Key

### 安装步骤

1. **克隆项目**

   ```bash
   git clone <repo-url>
   cd elelib-app
   ```

2. **安装前端依赖**

   ```bash
   npm install
   ```

3. **配置后端**

   ```bash
   cd server
   npm install
   ```

   编辑 `server/.env`，填入 DeepSeek API Key：

   ```
   DEEPSEEK_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **配置 API 地址**

   编辑 `src/utils/api.js`，将 IP 地址改为本机局域网 IP，确保手机能访问后端服务。

5. **启动后端**

   ```bash
   cd server
   npm start
   ```

6. **启动 n8n（通知服务）**

   ```bash
   cd n8n
   docker-compose up -d
   ```

7. **启动前端**

   ```bash
   npx expo start
   ```

8. **手机预览**

   打开 Expo Go App，扫描终端中的二维码即可预览。

## 页面说明

| 页面 | 说明 |
|------|------|
| 首页 | 展示学习中的内容、最近添加、统计数据 |
| 搜索 | 全局搜索，支持多维度筛选 |
| 添加内容 | 粘贴链接或输入文本，AI 智能解析 |
| 学习 | 按状态分类展示学习内容（待学习/学习中/已完成） |
| 个人中心 | 用户信息、统计数据、设置入口 |
| 内容详情 | 完整信息、学习状态管理、学习日志、备注 |
| 通知设置 | 配置通知渠道和提醒规则 |
| 登录注册 | 手机号/邮箱验证码注册登录 |

## API 接口

### POST /api/parse — AI 内容解析

请求体：

```json
{
  "content": "链接或文本内容",
  "type": "link | text"
}
```

响应：

```json
{
  "title": "内容标题",
  "summary": "内容摘要",
  "tags": ["标签1", "标签2"],
  "category": "分类",
  "platform": "来源平台"
}
```

### GET /api/health — 健康检查

响应：

```json
{
  "status": "ok"
}
```

## 许可证

MIT
