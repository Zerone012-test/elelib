# elelib n8n 通知服务

## Docker 部署

### 前置要求
- 已安装 Docker Desktop（Windows/Mac）或 Docker Engine（Linux）

### 启动 n8n

```bash
cd n8n
docker-compose up -d
```

启动后访问：http://localhost:5678

- 用户名：admin
- 密码：elelib2024

> ⚠️ 首次登录后请立即修改密码！

### 停止 n8n
```bash
cd n8n
docker-compose down
```

## 通知工作流配置

### 方式一：导入工作流

1. 打开 n8n（http://localhost:5678）
2. 点击左上角菜单 → Import from File
3. 选择 `elelib-notification-workflow.json`
4. 点击 Import
5. 配置你的通知渠道（微信/邮件/钉钉等）

### 方式二：手动创建

#### 工作流1：学习提醒通知

```
[Webhook触发] → [定时检查] → [查询需要提醒的内容] → [发送通知]
```

**步骤：**

1. **Webhook 节点**
   - 路径：/webhook/learning-remind
   - 方法：POST
   - 接收：`{ userId, contentId, title, lastStudyDate }`

2. **Function 节点**（判断是否需要提醒）
   ```javascript
   // 如果距离上次学习超过设定天数，发送通知
   const lastStudy = new Date($json.lastStudyDate);
   const now = new Date();
   const daysDiff = Math.floor((now - lastStudy) / (1000 * 60 * 60 * 24));
   
   return {
     needRemind: daysDiff >= 3,  // 超过3天未学习则提醒
     daysDiff: daysDiff,
     title: $json.title,
     contentId: $json.contentId
   };
   ```

3. **IF 节点**
   - 条件：`{{ $json.needRemind }}` 等于 `true`

4. **通知节点**（根据你的需求选择）
   - 微信：使用企业微信 Webhook
   - 钉钉：使用钉钉自定义机器人
   - 邮件：使用 Send Email 节点
   - Bark：使用 HTTP Request 调用 Bark API（iOS推送）

#### 工作流2：每日学习打卡提醒

```
[Cron定时触发] → [查询今日未打卡内容] → [发送汇总通知]
```

**步骤：**

1. **Cron 节点**
   - 模式：每天 9:00
   - Cron: `0 9 * * *`

2. **HTTP Request 节点**
   - 方法：GET
   - URL：`http://host.docker.internal:3000/api/unchecked-today`
   - （需要后端添加此接口）

3. **通知节点**
   - 发送今日待学习内容列表

## 与 elelib 后端对接

elelib 后端（server/index.js）可以通过 HTTP Request 节点调用 n8n 的 Webhook：

```javascript
// 在后端添加通知触发
async function triggerNotification(content) {
  await fetch('http://localhost:5678/webhook/learning-remind', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: content.userId,
      contentId: content.id,
      title: content.title,
      lastStudyDate: content.updatedAt,
    }),
  });
}
```

## 推荐通知渠道

| 渠道 | 配置难度 | 说明 |
|------|---------|------|
| **Bark**（iOS） | ⭐ 最简单 | 下载 Bark App，获取推送 URL 即可 |
| **企业微信** | ⭐⭐ | 创建群机器人，获取 Webhook URL |
| **钉钉** | ⭐⭐ | 创建自定义机器人，获取 Webhook URL |
| **邮件** | ⭐⭐ | 配置 SMTP 服务器 |
| **Telegram** | ⭐⭐ | 创建 Bot，获取 Token |
