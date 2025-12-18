# 冬至饺子碗 (Winter Solstice Dumpling Bowl) 🥟

一个温暖互动的冬至主题 Web 应用。在这里，你可以制作由 AI 生成情感寄语的数字饺子，将它们投入公共的“饺子碗”中与大家分享，或者通过暗号私密地发送给特别的人。

![Dumpling Bowl Screenshot](./public/preview.png)

## 功能特性 ✨

*   **互动饺子碗**：
    *   采用俯视视角的公共饺子碗，所有人的饺子都在这里汇聚。
    *   **筷子交互**：鼠标悬停在饺子上，会触发筷子夹起的动画效果，生动有趣。
*   **AI 创意工坊**：
    *   自定义馅料和烹饪方式（煮、蒸、煎）。
    *   **DeepSeek AI 加持**：基于你的输入，AI 会生成独一无二的“情感寄语”和“风味描述”，赋予每个饺子灵魂。
*   **分享与传递**：
    *   **公共汤底**：选择“清汤”或“酸汤”主题，将饺子公开展示给所有人。
    *   **私密暗号**：创建带有暗号（及提示谜语）的私密饺子。只有知道暗号的人才能找到并“吃”到它。
*   **我的饺子**：
    *   记录你亲手包的每一个饺子。
    *   收藏你通过暗号解锁的每一个惊喜。
*   **社交互动**：点赞、分享，传递冬至的温暖。

## 技术栈 🛠️

*   **前端**: React, Vite, TypeScript
*   **样式**: Tailwind CSS
*   **动画**: Framer Motion (负责碗中布局与交互动画)
*   **后端**: Supabase (PostgreSQL 数据库, RLS 行级安全策略, Storage 存储)
*   **AI 集成**: LangChain.js (连接 DeepSeek API)

## 安装与运行 🚀

1.  **克隆代码仓库**
    ```bash
    git clone https://github.com/yourusername/dumpling-bowl.git
    cd dumpling-bowl
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **环境配置**
    *   复制 `.env.example` 为 `.env`:
        ```bash
        cp .env.example .env
        ```
    *   填入你的 API 密钥:
        *   `VITE_SUPABASE_URL`: 你的 Supabase 项目 URL。
        *   `VITE_SUPABASE_ANON_KEY`: 你的 Supabase Anon Key。
        *   `VITE_DEEPSEEK_API_KEY`: 你的 DeepSeek API Key。

4.  **数据库初始化 (Supabase)**
    *   进入 Supabase 项目的 **SQL Editor**。
    *   复制 `supabase/init.sql` 文件的全部内容并运行。
    *   这将自动执行以下操作：
        *   创建 `dumplings` 表结构。
        *   启用并配置 RLS 安全策略。
        *   创建 `dumpling-images` 存储桶。

5.  **启动应用**
    ```bash
    npm run dev
    ```

## 使用指南 📖

*   **首页 (Home)**: 浏览公共饺子碗。点击切换按钮可查看“我的饺子”历史记录。
*   **包饺子 (Make)**: 点击底部的 “+” 按钮开始制作。
    *   选择 **“公开”** 投入公共碗。
    *   选择 **“私密”** 设置暗号和提示，发送给特定的人。
*   **吃饺子 (Receive)**: 点击“礼物”图标，输入暗号（或根据提示猜暗号），解锁隐藏的美味。

## 开源协议

MIT
