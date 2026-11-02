![Bailongma](https://github.com/xiaoyuanda666-ship-it/BaiLongma/blob/main/images/AGI128k.jpg)

# Bailongma

Bailongma 是一个持续运行的桌面 AI Agent 项目。它不是一次问答结束就退出的聊天程序，而是由主循环驱动：有用户消息时优先处理，空闲时按节奏继续整理记忆、检查任务、刷新上下文，并把状态实时推送到 Brain UI。

项目由 Electron 桌面壳、本地 HTTP 服务、LLM 调用层、记忆系统、工具执行器、语音系统、社交连接器和 Brain UI 组成。它的目标是让一个本地 Agent 既能聊天，也能记住、行动、观察自己的运行状态，并通过工具完成文件、网页、媒体、提醒、任务和系统级操作。

## 主要能力

- 持续运行的主循环：处理用户消息、后台消息、提醒、任务续跑和空闲心跳。
- 记忆系统：基于本地 SQLite 持久化对话、记忆、行动日志、提醒、预取缓存、媒体历史和线程状态，并支持全文检索、语义补充、去重与合并。
- 动态上下文注入：每轮对话前自动选择相关记忆、最近对话、用户画像、工具结果、UI 信号、预取内容和运行状态。
- 多模型接入：通过 OpenAI 兼容接口连接 DeepSeek、MiniMax、OpenAI、Qwen、Moonshot、Zhipu、MiMo 以及自定义服务。
- 工具系统：按需注入工具，支持通信、文件系统、Shell、网页读取、搜索、媒体生成、记忆管理、UI 卡片、任务、提醒、本地 Agent 委托和系统操作。
- Brain UI：提供聊天、思考流、记忆图、焦点线程、热点面板、文档面板、人物卡片、语音控制、设置页和 ACUI 卡片渲染。
- 语音能力：支持云端 ASR（阿里云百炼、腾讯云、科大讯飞、火山引擎）和本地 ASR（AetherMesh Whisper），TTS 支持豆包语音合成 2.0、MiniMax、OpenAI、ElevenLabs、火山引擎基础版、自定义 OpenAI 兼容服务和 AetherMesh 语音克隆（XTTS-v2 等本地模型），可在 UI 中配置语音输入、语音输出和声音参数。支持逐人语音偏好，可在人物卡片中为每个角色指定独立的 TTS 语言和音色。
- 社交连接器：支持 Discord、微信和 Telegram 桥接，外部消息进入同一个主循环，回复按渠道路由返回。
- 本地资源感知：启动时收集系统信息、桌面信息、已安装软件、本地 Agent、SSH 与 Git 资源、地理天气和热点内容。
- 桌面集成：Electron 窗口、托盘、自动更新状态、日志落盘、单实例运行和焦点横幅。

## 项目结构

```text
electron/              Electron 主进程、预加载脚本和桌面窗口控制
src/index.js           Agent 主循环、调度、任务状态和启动流程
src/api.js             本地 HTTP 服务、SSE、WebSocket、设置和管理接口
src/llm.js             LLM 流式调用、工具调用执行和重试保护
src/config.js          Provider、模型、语音、社交、搜索和安全配置
src/db.js              SQLite 数据表、索引和持久化读写
src/memory/            记忆识别、注入、线程、焦点、召回和整理
src/context/           运行时上下文、规则、关键词和片段选择
src/capabilities/      工具 schema、执行器、沙箱和工具市场
src/social/            社交平台连接器和消息路由
src/voice/             云端 ASR、TTS 服务和语音相关逻辑
src/ui/brain-ui/       Brain UI 前端、ACUI 组件和可视化面板
scripts/               构建、探测、修复、冒烟测试和辅助脚本
sandbox/               Agent 工作区与生成内容存放区
data/                  本地运行数据，打包时不会带入安装包
```

## 运行方式

建议使用 Node.js 22.12 或更高的 LTS 版本（`@electron/rebuild` 要求 Node.js ≥22.12）。`npm start`、`npm run start:backend` 和 `npm run dev` 支持 Windows、macOS 和 Linux；后端启动时会加载项目根目录中存在的 `.env`，没有该文件也可启动。

先安装依赖：

```bash
npm install
```

启动桌面应用：

```bash
npm start
```

Windows 上需要从 iPad、手机或另一台电脑访问时，可使用安全局域网脚本（依赖 Windows PowerShell 证书工具）：

```bash
npm run start:lan
```

该命令会生成长期有效的本地根证书和当前局域网地址对应的 HTTPS 服务证书，并在终端输出：

- 根证书安装地址；
- 带局域网配对口令的 HTTPS 访问地址。

iPad 首次使用时，需要安装根证书描述文件，并在“设置 → 通用 → 关于本机 → 证书信任设置”中启用完全信任。配对口令通过 URL fragment 传递，页面保存后会立即从地址栏移除。语音配置仍只保存在运行 BaiLongma 的主机上，不会复制到移动设备。

也可以直接在桌面端打开“设置 → 安全 → 局域网访问”。开启并重启后，页面会显示可复制的完整访问链接、根证书二维码和访问二维码；如果主机有多个局域网地址，可以在下拉框中切换。

桌面窗口与局域网浏览器共用主机上的聊天数据库：新消息会实时同步，页面重新获得焦点或 SSE 重连时也会自动补齐。语音回复只在发起该次语音输入的窗口或浏览器标签页播放，其他已打开的客户端只同步文字。

只启动本地后端：

```bash
npm run start:backend
```

开发时自动重启后端：

```bash
npm run dev
```

Windows 上也可以用以下脚本启动局域网桌面端或后端；macOS/Linux 请使用桌面端“设置 → 安全 → 局域网访问”：

```bash
npm run start:lan
npm run start:backend:lan
```

## 配置

首次启动后会进入激活页，填写已支持 Provider 的 API Key，并选择端点支持的 API 格式：Responses API 或 Chat Completions API。自定义端点也支持两种格式；Base URL 填写 API 根地址（如 `https://example.com/v1`），不用附加 `/responses` 或 `/chat/completions`。格式会随各 Provider 配置保存，旧配置继续使用 Responses。也可以通过 `.env` 提供环境变量：

```env
LLM_PROVIDER=minimax
MINIMAX_API_KEY=your_key
```

常用配置可以在 Brain UI 的设置页中完成：

- 模型 Provider、API 格式、模型、温度和 API Key。修改 API 格式会先验证连接；当前工具调用链保持原连接，新设置从下一次对话回合生效。
- 语音识别、TTS Provider、音色和凭证。
- 社交平台连接参数。
- 嵌入、网页搜索和安全开关。
- Agent 名称、UI 行为和媒体相关偏好。

配置会持久化到本地数据目录。局域网业务接口需要配对口令；浏览器通过配对链接建立短期 HttpOnly 会话，以访问聊天、实时消息和媒体。原生 API 客户端使用 `Authorization: Bearer <口令>`，并需开启局域网访问。页面和配对证书等启动资源可以匿名加载；跨源页面及 `Origin: null` 请求不能调用业务接口。

## Web 入口

本地服务默认监听：

```text
http://127.0.0.1:3721
```

常用页面：

| 页面 | 地址 | 用途 |
| --- | --- | --- |
| Brain UI | `/brain-ui` | 主界面、聊天、状态、设置和可视化 |
| 激活页 | `/activation` | 首次配置 API Key |
| 运行状态 | `/status` | 查看循环、任务和记忆概览 |
| 配额状态 | `/quota` | 查看当前请求与限流状态 |
| Turn Trace | `/turn-trace` | 查看回合级运行轨迹 |

如果 Electron 启动时默认端口被占用，主进程会自动寻找可用端口并加载对应地址。

## 常用 API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/message` | 发送一条用户消息到主循环 |
| `GET` | `/events` | 订阅 SSE 事件流 |
| `GET` | `/status` | 获取运行状态 |
| `GET` | `/quota` | 获取配额与限流信息 |
| `GET` | `/memories` | 查询记忆 |
| `PATCH` | `/memories/:id` | 更新记忆 |
| `DELETE` | `/memories/:id` | 删除记忆 |
| `GET` | `/conversations` | 查询最近对话 |
| `GET` | `/settings` | 获取设置摘要 |
| `POST` | `/activate` | 写入 Provider 配置并激活 |
| `POST` | `/settings/model` | 切换模型 |
| `POST` | `/settings/models` | 从提供商动态读取模型列表（区分未配置、未公开目录 API、缓存及内置兜底） |
| `POST` | `/settings/temperature` | 调整温度 |
| `GET` | `/settings/heartbeat` | 获取心跳开关和默认间隔 |
| `POST` | `/settings/heartbeat` | 保存心跳开关和默认间隔 |
| `GET` | `/settings/voice` | 获取语音识别设置 |
| `POST` | `/settings/voice` | 保存语音识别设置 |
| `GET` | `/settings/tts` | 获取 TTS 设置 |
| `POST` | `/settings/tts` | 保存 TTS 设置 |
| `POST` | `/tts/stream` | 流式生成语音 |
| `GET` | `/social/wechat-clawbot/qr` | 获取微信桥接二维码状态 |
| `POST` | `/social/wechat-clawbot/logout` | 退出微信桥接 |
| `POST` | `/admin/stop` | 暂停主循环 |
| `POST` | `/admin/start` | 恢复主循环 |
| `POST` | `/admin/restart` | 重启应用进程 |
| `POST` | `/admin/reset-memories` | 清空记忆和对话 |
| `POST` | `/admin/reset-files` | 清空沙箱文件 |

部分接口还用于 Brain UI 内部面板，例如热点、文档、人物卡片、媒体历史、AI 视频面板、ACUI 和云端语音识别。

## 图像生成

Bailongma 通过 AetherMesh 连接 Ollama 上的 `x/z-image-turbo:bf16` 模型实现本地文生图，也支援 OpenAI 格式的任何图像生成服務。

### 架构

```text
用户输入 "画一张..." → LLM 调用 generate_image 工具
  → Provider 注册表路由到 AetherMeshImageProvider
  → POST {aethermeshBaseURL}/v1/images/generations（OpenAI 兼容格式）
  → 收到 b64_json → 持久化到本地 → 回传 URL → 前端显示
```

### 配置

无需额外设定。图像生成共用 AetherMesh 的 baseURL 和 key（来自 TTS/Voice 配置）：

```json
{
  "voice": {
    "aethermeshBaseURL": "http://192.168.1.200:8001",
    "aethermeshKey": "your-api-key"
  }
}
```

配置可在 Brain UI 的设置面板中完成（TTS 或 ASR 页签），或直接编辑 `config.json`。

### 在聊天中使用

在 Brain UI 聊天输入框输入以下触发词，AI 会自动调用图像生成：

- 中文：`画一张...`、`画个...`、`帮我画...`、`生成图片...`、`配图...`
- 英文：`draw...`、`paint...`、`generate image of...`、`picture of...`

支援的尺寸比例：`1:1`、`16:9`、`4:3`、`3:4`、`9:16`，每次最多 4 张。

### API 调用（程式开发）

#### 通过聊天接口（AI 自动路由）

```bash
curl -X POST http://127.0.0.1:3721/message \
  -H "Content-Type: application/json" \
  -d '{"content": "画一张山水画，16:9", "from_id": "external"}'
```

AI 收到后会解析意图，自动调用 `generate_image` 工具，结果会通过 SSE 事件 `image_created` 推送：

```json
{
  "type": "image_created",
  "data": {
    "urls": ["/media/chat/abc123.png"],
    "prompt": "山水画",
    "aspect_ratio": "16:9",
    "n": 1
  }
}
```

#### 直接调用 AetherMesh（不经过 LLM）

AetherMesh 提供 OpenAI 兼容的 `/v1/images/generations` 端点，任何语言的 OpenAI SDK 均可使用：

```bash
curl -X POST http://192.168.1.200:8001/v1/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-api-key" \
  -d '{
    "model": "x/z-image-turbo:bf16",
    "prompt": "a cute cat, digital art",
    "n": 1,
    "size": "1024x1024",
    "response_format": "b64_json"
  }'
```

响应：

```json
{
  "created": 1710000000,
  "data": [
    { "b64_json": "<base64-encoded-image-data>" }
  ]
}
```

Python 示例：

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://192.168.1.200:8001/v1",
    api_key="your-api-key"
)

response = client.images.generate(
    model="x/z-image-turbo:bf16",
    prompt="a cute cat, digital art",
    n=1,
    size="1024x1024",
    response_format="b64_json"
)

# b64_json → 存檔
import base64
for item in response.data:
    img_data = base64.b64decode(item.b64_json)
    with open("output.png", "wb") as f:
        f.write(img_data)
```

JavaScript 示例：

```javascript
const response = await fetch("http://192.168.1.200:8001/v1/images/generations", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "x/z-image-turbo:bf16",
    prompt: "a cute cat, digital art",
    n: 1,
    size: "1024x1024",
    response_format: "b64_json",
  }),
})
const { data } = await response.json()
const buffer = Buffer.from(data[0].b64_json, "base64")
require("fs").writeFileSync("output.png", buffer)
```

支援的尺寸参数：

| aspect_ratio | size |
|---|---|
| `1:1` | `1024x1024` |
| `16:9` | `1344x768` |
| `4:3` | `1152x864` |
| `3:4` | `864x1152` |
| `9:16` | `768x1344` |

### Provider 优先级

AetherMesh 图像生成优先级高于 MiniMax。当 AetherMesh 配置存在时，`generate_image` 工具自动路由到 AetherMesh；若需回退到 MiniMax，移除 AetherMesh baseURL 即可。

## 图像识别

Bailongma 通过 `analyze_image` 工具让 LLM 理解图片内容。模型在对话中接收到图片时，可以自动调用分析工具获取图片描述，或由用户显式要求分析。

### 支持的途径

| 方式 | 说明 |
| --- | --- |
| **Gemma Vision（AetherMesh）** | 通过本地部署的 AetherMesh 调用 Gemma 3 Vision 等多模态模型，完全离线 |
| **渠道内置 Vision** | Telegram 收到的图片可自动送入 vision 模型分析 |

### 配置

在 Brain UI 设置页 → AI 面板中，配置图像识别模型的 Base URL 和 Key（复用 AetherMesh 配置即可，需 vision 模型如 `gemma-3-12b-it-vision`）。

### 在聊天中使用

用户发送含图片的消息（通过 Brain UI 粘贴/拖拽，或 Telegram 发送图片）时，LLM 可自动调用 `analyze_image` 工具理解图片。也可直接要求分析：

- 中文：`分析这张图片`、`图片里有什么`
- 英文：`what's in this image`、`analyze this picture`

## 语音系统

### ASR（语音识别）

| 服务商 | 字段 | 说明 |
| --- | --- | --- |
| 阿里云百炼 Paraformer（首选） | `aliyunApiKey` | 延迟低，中文效果出色 |
| 腾讯云 ASR | `tencentSecretId/Key/AppId` | 支持粤语、英语等多语种 |
| 科大讯飞 RTASR | `xunfeiAppId/ApiKey/ApiSecret` | 中文识别老牌服务 |
| 火山引擎 ASR | `volcAsrApiKey/AppKey/AccessKey/ResourceId` | 字节跳动云端 ASR |
| AetherMesh Whisper（本地） | `aethermeshBaseURL` + `aethermeshAsrModel` | 本地部署，完全私密，OpenAI `/v1/audio/transcriptions` 兼容格式 |

### TTS（语音合成）

| 服务商 | 字段 | 说明 |
| --- | --- | --- |
| 豆包语音合成 2.0（首选） | `doubaoKey` | 流式低延迟，中文音色丰富 |
| MiniMax | 复用 LLM 密钥 | 无需额外配置 |
| OpenAI | `openaiTtsKey` | 英文效果顶级 |
| ElevenLabs | `elevenLabsKey` | 超自然音色，有免费额度 |
| 火山引擎基础版 | `volcanoAppId` + `volcanoToken` | 传统版 TTS |
| 自定义 OpenAI 兼容 | `customTtsKey/ BaseURL/Model` | 兼容 OpenAI `/v1/audio/speech` 接口 |
| AetherMesh 语音克隆（本地） | `aethermeshBaseURL` | XTTS-v2 等本地模型，支持声音克隆 |

### 本地语音配置示例

使用 AetherMesh 连接本地 XTTS-v2 TTS 和 Whisper ASR：

```json
{
  "voice": {
    "voiceProvider": "aethermesh",
    "aethermeshBaseURL": "http://192.168.1.200:8001",
    "aethermeshKey": "your-api-key",
    "aethermeshAsrModel": "whisper-large-v3",
    "aethermeshLanguage": "zh-tw"
  },
  "tts": {
    "ttsProvider": "aethermesh",
    "aethermeshBaseURL": "http://192.168.1.200:8001",
    "aethermeshKey": "your-api-key",
    "aethermeshLanguage": "zh-tw",
    "ttsVoiceId": "your-registered-voice-uuid"
  }
}
```

> ⚠️ XTTS-v2 需要先通过 `POST /v1/voices` 注册/克隆声音，`ttsVoiceId` 应使用注册后返回的 UUID，而非模型名。

AetherMesh 也提供语音识别（ASR）服务。Bailongma 使用其 OpenAI 兼容的 `/v1/audio/transcriptions`（文件上传）和 WebSocket `/v1/audio/transcriptions/stream`（实时流式）端点进行语音转文字，支持 Telegram 语音消息和 Brain UI 语音输入。

### 逐人语音偏好

在人物卡片中可以为每个角色指定独立的 TTS 语言和音色。当 Agent 对该角色说话时，会自动使用其对应的语言和音色进行合成。如果角色配了非其语言的文本，系统会自动翻译后再合成语音。

配置方式：在 Brain UI 的人物卡片面板中，选择 TTS 服务商（如 AetherMesh），填写该角色的声音 ID 和语言代码（如 `zh-tw`、`en`、`ja` 等）。

## 社交连接器

### Discord

通过 Discord Bot 接收和发送消息，支持多频道和多服务器。

### 微信

通过微信客户端桥接（Clawbot），扫码连接后自动收发消息。

### Telegram

通过 Telegram Bot API 长轮询方式接收消息，回复自动路由回对应聊天。

配置步骤：

1. 在 Telegram 中通过 [@BotFather](https://t.me/BotFather) 创建 Bot，获取 Token
2. 设置环境变量：

```text
TELEGRAM_BOT_TOKEN=<your-bot-token>
```

3. 启动 Bailongma 后自动开始轮询消息

特性：

- 长轮询模式，适配 NAT/家庭网络环境
- 自动重连（指数退避，2s → 60s）
- 消息进入主循环统一处理，回复按渠道路由返回 Telegram
- 支持 SSE 事件流推送社交状态变化
- **语音消息收发**：语音消息自动转文字（AetherMesh Whisper），回复以 TTS 语音返回。可通过 `/voice auto|on|off` 命令控制模式。需先配置 AetherMesh 语音服务。
普通 JSON 请求体默认限制为 1 MiB，超限返回 HTTP 413。聊天 `/message` 的完整请求体限制为 30 MiB，以兼容 base64 图片；文件资源、知识导入和视频接口使用各自的有限上传上限。

## 数据与持久化

Bailongma 的长期状态主要保存在本地 SQLite 数据库中，包括：

- 对话记录、参与者身份和用户画像。
- 记忆节点、记忆关系、全文检索索引和可见性状态。
- 行动日志、工具结果摘要和回合轨迹。
- 提醒、预取任务、预取缓存和 UI 信号。
- 媒体历史、音乐库和 AI 视频记录。
- 焦点线程、承诺状态和旧焦点栈迁移结果。
- 微信桥接凭证与各类本地配置。

`sandbox/` 用作 Agent 的工作区，适合放置生成文件、临时项目、下载内容和媒体产物。`data/` 是运行数据目录，打包时会被排除。

## 工具系统

工具 schema 按能力拆分在 `src/capabilities/schemas/` 下，运行时由 `src/capabilities/schemas.js` 汇总。主循环会根据当前消息、任务状态、最近行动日志、UI 信号和可用 Provider 能力选择本轮要暴露给模型的工具，避免每轮都注入完整工具集。

内置工具覆盖这些方向：

- 给用户或外部渠道发送消息。
- 读取、列目录、写入和删除文件。
- 执行 Shell 命令和管理长运行进程。
- 搜索网页、抓取网页、读取浏览器内容。
- 搜索、召回、写入、合并和降权记忆。
- 管理提醒和预取任务。
- 展示、更新和关闭 ACUI 卡片。
- 生成语音、控制媒体面板、管理音乐和生成视频。
- 委托本地 Agent 执行子任务。
- 复核已完成工作。

工具市场允许安装自定义工具。安装后的工具会持久化在沙箱相关目录中，并在后续回合按需加入可用工具列表。

## Brain UI

Brain UI 是项目的主要操作界面，前端位于 `src/ui/brain-ui/`。它负责展示：

- 多渠道聊天和实时思考流。
- 记忆图、焦点线程和当前任务状态。
- 热点信息、文档知识、人物卡片和系统提示预览。
- 语音面板、TTS 效果、微信二维码弹窗和设置页。
- ACUI 卡片，如天气、自检、唤醒、图片、视频和安全确认。

前端通过 HTTP、SSE 和 WebSocket 与后端通信。Electron 预加载脚本会额外提供桌面端能力，例如窗口缩放、更新状态和外链打开。

## 测试与维护脚本

常用脚本：

```bash
npm run smoke:tools
npm run smoke:brain-ui
npm run smoke:social
npm run test:rule-context
npm run test:complex-task
npm run test:relevance
npm run test:section-gate
npm run test:agent-skills
npm run test:config-upgrade
npm run test:llm-protocols
```

`test:llm-protocols` 使用项目自带 Electron 的 Node 运行时匹配 SQLite 原生模块，在临时数据目录运行双协议、工具循环、配置和界面回归；模型请求仅连接本机模拟 SSE 服务，不调用付费 API。

记忆修复和配置探测：

```bash
npm run repair:memories:dry
npm run repair:memories
npm run probe:config-upgrade
```

打包与构建：

```bash
# macOS（Intel Mac 建议指定 x64，避免双架构重构后原生模块架构不匹配）
npm run build:mac:x64      # 只构建 x64 DMG
npm run build:mac:arm64    # 只构建 arm64 DMG
npm run build:mac           # 同时构建 x64 + arm64 DMG

# Linux（需在 Linux 系统上执行，不支持交叉编译）
npm run build:linux          # 默认 x64，产出 AppImage + deb
npm run build:linux:x64
npm run build:linux:arm64

# Windows（可在 macOS 或 Windows 上执行）
npm run build:win            # 产出 NSIS 安装包

# 通用构建
npm run build                # 构建当前平台
```

> ⚠️ **Mac 架构注意：** `npm run build:mac` 会先重建 x64 的 better-sqlite3，再重建 arm64。**最后留在 node_modules 中的是 arm64 架构**，如果你在 Intel Mac 上继续用 `npm start` 开发，需要重新重建 x64：
> ```bash
> npx electron-rebuild -f -w better-sqlite3 -v 33.4.11 -a x64
> ```

> ⚠️ **Linux 构建注意：** electron-builder 不支持跨平台编译，Linux 包必须在 Linux 系统上构建。Ubuntu 需先安装依赖：
> ```bash
> sudo apt-get install -y libgtk-3-dev libxss1 libnss3 libasound2 libnotify-dev libxtst-dev libx11-xcb-dev libgl1-mesa-dev
> ```

### Windows 构建詳解

#### 支援的編譯方式

`npm run build:win` 無論在 macOS（交叉編譯）或 Windows（原生編譯）皆可執行，會依序執行：

1. `prebuild-clean.mjs` — 清除上次構建殘留
2. `build-macos-speech.mjs` — 僅 macOS 環境執行，跳過
3. `install-win-native.mjs` — **關鍵步驟**：從 npm registry 下載 `@img/sharp-win32-x64` 和 `@img/sharp-libvips-win32-x64`，並從 GitHub Releases 下載 better-sqlite3 的 Electron ABI 130 prebuilt binary
4. `prebuild-win.mjs` — 檢查 electron-builder 快取，提示開發者模式權限
5. `electron-builder --win` — 執行實際打包（可能因 Host 系統 Node.js 版本而蓋掉 better-sqlite3 binary）
6. `postbuild-fix-win.mjs` — **驗證與修復**：比對 `scripts/.cache-bs3/better_sqlite3.node` 與打包產出，若被蓋掉則還原正確的 Windows/Electron binary

**注意事項：**
- **sharp 模組**：`@huggingface/transformers` 依賴 sharp，cross-platform 編譯需要手動安裝目標平台的 native binary。`install-win-native.mjs` 會處理這一步，但若 sharp 版本更新，需確保對應的 `@img/sharp-win32-x64` 版本在 npm registry 存在
- **better-sqlite3**：macOS 無法編譯 Windows 的 better-sqlite3，故依賴 prebuilt release。Electron 版本與 ABI 的對應由 `node-abi` 套件動態查詢。目前 Electron 33 使用 ABI 130、macOS Node.js 22 為 127、Windows Node.js 24 為 137
- **Host Node.js 與 Electron ABI 不同時**：無論 macOS 交叉編譯或 Windows 原生編譯，`npm install` 的 postinstall 可能用系統 Node.js 版本產生錯誤 ABI 的 binary。`install-win-native.mjs` 會自動從 GitHub Releases 下載正確的 Electron ABI prebuilt；若下載失敗（如無網路），在 Windows 上會 fallback 到 `electron-rebuild`
- **postbuild-fix-win.mjs**：electron-builder 打包後比對 `scripts/.cache-bs3/better_sqlite3.node` 與打包產出，若被蓋掉則自動還原正確的 binary
- **Electron 版本更新時**：需確認 better-sqlite3 的 GitHub Releases 頁面有提供對應 ABI 的 prebuilt，否則需改用 `electron-rebuild` 在 Windows 上原生編譯
- **npm v22 相容性**：`.npmrc` 設有 `allow-remote=all`，`package.json` 的 `allowScripts` 陣列列了 `sharp`、`electron`、`onnxruntime-node`、`protobufjs`，確保 install scripts 在 macOS 上正常執行
- **構建產出**：位於 `release/` 目錄，預設為 NSIS 安裝包

#### 在 Windows 上原生編譯

```bash
# 1. 確認 Node.js 版本（建議 v20+；v22+ 需 .npmrc 白名單）
git clone <repo>
cd Bailongma_ft

# 2. 複製設定（config.json 在 .gitignore 中，需從舊版或 activation 頁產生）
cp /path/to/old/config.json ./

# 3. 安裝依賴
npm install

# 4. 打包（會自動處理 better-sqlite3 的 Electron ABI 修正）
npm run build:win

# 5. （可選）若要用 node src/index.js 測試，需重建給 Node.js 使用
npm rebuild better-sqlite3
```

**Windows 原生編譯注意事項：**
- **PowerShell 執行策略**：若 npm scripts 調用 `.ps1` 失敗，以系統管理員執行：`Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`
- **開發者模式**：Windows 需開啟「開發者模式」（設定 → 隱私權與安全性 → 開發人員專用），讓 electron-builder 能建立符號連結
- **Node.js 版本**：Node.js v22+ 預設封鎖 install scripts，已透過 `.npmrc` 的 `allow-remote=all` 處理。若仍失敗，可以加 `--ignore-scripts` 安裝後手動執行 postinstall
- **node src/index.js 模式**：安裝後需執行 `npm rebuild better-sqlite3`，因為 `electron-builder install-app-deps` 會將 native modules 編譯給 Electron（ABI 130）而非 Node.js（ABI 取決於 Node 版本）。重建後 native modules 改用 Node.js ABI，可正常啟動
- **用戶數據目錄**：source 模式使用 repo root，打包後使用 `%APPDATA%\com.xiaoyuanda.bailongma\`。可透過環境變數 `BAILONGMA_USER_DIR` 覆蓋
- **Telegram token**：設定 `TELEGRAM_BOT_TOKEN` 環境變數，或透過 Brain UI activation 頁填入
- **防毒軟體**：部分防毒軟體可能隔離 NSIS 安裝包或 better-sqlite3 的 .node 檔，需加入白名單

发布到 GitHub Releases：

```bash
npm run publish
```

## 安全与访问控制

- 默认只允许本机访问本地服务。
- 敏感路径包括激活、设置、管理和记忆修改接口。
- 可以通过环境变量显式允许局域网访问。
- 可以通过 API Token 让远程请求携带凭证访问。
- 文件与工具能力经过执行器统一路由，部分危险操作会进入确认或策略流程。
- Electron 桌面端启用上下文隔离，前端通过预加载桥接访问必要能力。

## License

[MIT License](./LICENSE)

## 浏览器架构

网页操作统一通过腾讯 BrowserSkill 操作用户选择的真实 Chrome Agent Window。Electron 仅显示应用界面，不再内嵌网页。请在 Brain UI 的“Chrome 浏览器任务”中配置 CLI 路径、选择 Chrome 实例和接管/恢复会话。详见 [接入、能力与生命周期说明](docs/browserskill-backend.md)。
