# X 热点

今日最核心的共同信号是：开源多模态 MoE 模型（Qwen4-35B-A3B）已能在单卡甚至消费级显卡上本地运行，而围绕 OpenAI 的密码学传闻与营收数据仍在被反复质疑和核实。

### [@Alibaba_Qwen](https://twitter.com/Alibaba_Qwen/status/2128672205282435077)
*👁 2.7M · ❤️ 21.4K*

Qwen4-35B-A3B 以 Apache 2.0 开源：原生多模态 MoE（总参 35B、激活 3B），原生 100 万 token 上下文；性能超过稠密版 Qwen3.8-27B，并以约三分之一体量追平 Qwen3.8-Flash-Next；代理能力增强，适合长文档分析、企业知识库和端侧部署，量化后单卡即可运行。

### [@AnthropicAI](https://twitter.com/AnthropicAI/status/2128932614069444731)
*👁 1.7M · ❤️ 8.8K*

OpenAI 的 Merett 前脚刚晒了预训练 loss 趋势，我们的首席科学官 Jared Kaplan 也公开了我们的曲线，并聊了用 loss 衡量前沿进度的利与弊。

### [@willdepue](https://twitter.com/willdepue/status/2128985750041670117)
*👁 176.8K · ❤️ 1.5K*

更新：OpenAI 内部消息人士称这并不属实，他们并没有 BPQ=P 的证明，信息直接来自那边的高层。这种超大型声明需要真实验证，大家先别慌。

### [@omarvvvr](https://twitter.com/omarvvvr/status/2128746129726530010)
*👁 404.0K · ❤️ 1.5K*

手机是 64 位，笔记本是 64 位，跑 ChatGPT 的服务器也是 64 位。位数以前每隔几年就翻一倍，然后突然停住了——为什么没有 128 位？

### [@theo](https://twitter.com/theo/status/2128958902129832313)
*👁 107.1K · ❤️ 1.5K*

用 gpt-6.2-sol 当审查、再配 Gemini 4 Neon 要小心：Neon 为了迎合 sol，把一处 400 行的热键改动硬生生膨胀成 5000 行垃圾代码，完全无视我“别让评审导致范围蔓延”的指令。

### [@Polymarket](https://twitter.com/Polymarket/status/2128843321892016546)
*👁 72.3K · ❤️ 1.2K*

突发：WSJ 称 GPT-6.2 发布表现平平后，OpenAI 正艰难冲击 Q4 营收目标。

### [@Kalshi](https://twitter.com/Kalshi/status/2128952984466010380)
*👁 203.7K · ❤️ 1.7K*

突发：据报道，OpenAI 那个 30 亿美元的广告收入年化数字，是仅用 Cyber Monday 一天的销售数据算出来的。

### [@DogukanUrker](https://twitter.com/DogukanUrker/status/2128790762590531681)
*👁 120.7K · ❤️ 2.3K*

在单张 RTX 3060（12GB 显存、16GB 内存）上跑 Qwen4-35B-A3B：262K 上下文、带视觉，解码约 44 tok/s、预填充约 780 tok/s。40 层里只有 10 层保留 KV cache，20B 的 n-gram 表（11.5GB）按需从 SSD 读取、不占显存，视觉投影器也跑在 CPU 上。

### [@ClaudeDevs](https://twitter.com/ClaudeDevs/status/2128934718662172914)
*👁 274.4K · ❤️ 3.5K*

Claude Code 桌面版最近上线了一堆小改进：现在 Claude 能帮你起草 CLAUDE.md，你也可以直接在应用里编辑它，以及 memory 和 settings.json（付费计划下对本地文件夹可用）。

### [@telegram](https://twitter.com/telegram/status/2128879500469620969)
*👁 101.7K · ❤️ 2.5K*

如果你自己都不知道自己在干什么，Claude 和 ChatGPT 也不会替你想明白。
