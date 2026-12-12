# weapp-dev-template

基于 `weapp-dev` 的微信原生小程序模板。保留 WXML、页面 JSON 和微信原生 API，使用 TypeScript、Vite 和 Tailwind CSS 开发。首页可以查看组件和资源加载示例，另有启动日志、分包富文本和 TypeScript 云函数示例。

## 快速开始

准备 **Node.js 24.15+（24.x）**、**pnpm 12（推荐）**和[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。

```bash
git clone https://github.com/ReySun/weapp-dev-template.git
cd weapp-dev-template
pnpm install
pnpm dev
```

1. 首次编译完成并生成 `dist/` 后，用微信开发者工具导入**仓库根目录**。根目录的 [`project.config.json`](project.config.json) 会让开发者工具从 `dist/` 加载小程序。
2. 保持 `pnpm dev` 运行，在 `src/` 修改源码。构建器会监听变更并增量编译，小程序 npm 依赖也由构建器处理。
3. 用这个模板创建项目时，把 `projectname` 和 `appid` 换成自己的项目名和有权限的小程序 AppID。需要真机预览或上传时，用微信开发者工具打开对应项目。

运行 `pnpm build` 生成生产产物，再通过微信开发者工具预览或上传。

## 技术栈

| 用途 | 工具 |
| --- | --- |
| 页面与组件 | 微信小程序原生 WXML、JSON 和 TypeScript，API 类型来自 `miniprogram-api-typings` |
| 构建 | `weapp-dev`，使用 Vite 编译样式、tsdown 编译 TypeScript |
| 样式 | Tailwind CSS 3、`weapp-tailwindcss`、PostCSS、SCSS 和 Less |
| 示例组件 | Vant Weapp、TDesign、`mp-html` 和本地组件 |
| 代码检查与格式化 | Oxlint、Oxfmt、Prettier（WXML） |

## 特性与示例

| 特性 | 在哪里看 |
| --- | --- |
| **组件自动注册** | [首页 WXML](src/pages/index/index.wxml) 直接使用 `<van-button>`、`<van-icon>`、`<t-button>`、`<demo-card>` 和 `<same-name>`，构建时将解析结果写入产物的 `usingComponents`。[首页 JSON](src/pages/index/index.json) 中的导航栏展示了手动注册写法。 |
| **Tailwind 类名与样式转换** | [首页 WXML](src/pages/index/index.wxml) 的 `mt-[24rpx]` 和 Vant 的 `custom-class` 展示任意值和自定义属性。[首页 Less](src/pages/index/index.less)与[日志页 SCSS](src/pages/logs/logs.scss)都用了 `@apply`。 |
| **静态资源复制与开发服务器** | [TabBar 图标](src/app.json)保留在小程序包中。[首页 Logo](src/assets/cdn/images/logo.jpeg)在开发时由本地服务器提供，生产构建时复制到 `dist/assets/cdn/images/`。 |
| **npm 自动构建与分包依赖** | 首页点击「打开分包页面」可查看 [`mp-html` 富文本](src/package-sub1/pages/rich/rich.wxml)。这是普通分包，组件依赖放在 `dist/package-sub1/miniprogram_npm/`，页面通过 [`usingComponents`](src/package-sub1/pages/rich/rich.json) 引用。 |
| **TypeScript 路径别名与启动日志** | 底部「日志」展示小程序保存在本地的启动记录。[日志页脚本](src/pages/logs/logs.ts) 通过 `@/utils/util` 引用格式化函数。 |
| **TypeScript 云函数** | [`cloudfunction/get/index.ts`](cloudfunction/get/index.ts) 读取微信云环境的调用上下文，并返回事件参数及相关标识。 |

## 示例截图

| 组件自动注册 | 静态资源复制与 CDN |
| --- | --- |
| [<img src="screenshots/auto-components.png" alt="组件自动注册示例" width="320">](screenshots/auto-components.png) | [<img src="screenshots/copy-and-cdn.png" alt="静态资源复制与 CDN 示例" width="500">](screenshots/copy-and-cdn.png) |

## 项目结构

```text
.
├── src/
│   ├── app.{ts,json,scss}     # 应用入口、页面与 TabBar 配置、全局样式
│   ├── pages/                # 首页与日志页
│   ├── package-sub1/         # 普通分包，包含富文本页
│   ├── components/           # 本地组件
│   ├── assets/               # TabBar 图标与 Logo
│   └── utils/                # 工具函数
├── cloudfunction/get/        # TypeScript 云函数
├── typings/                  # 项目类型声明
├── vite.config.ts            # weapp-dev 与 Vite 配置
├── project.config.json       # 微信开发者工具项目配置
└── dist/                    # 小程序构建产物
```

## 配置指南

### 源码、产物与别名

- [`vite.config.ts`](vite.config.ts) 通过 `weapp.srcRoot` 从 `src/` 读取源码，通过 `weapp.outDir` 输出到 `dist/`。修改输出目录时，同步调整 [`project.config.json`](project.config.json) 中的 `miniprogramRoot` 和 `srcMiniprogramRoot`。
- `resolve.alias` 将 `@` 指向 `src/`。改别名时同步更新 [`tsconfig.json`](tsconfig.json) 中的 `compilerOptions.paths`，让编辑器和构建器解析到同一位置。
- `define.__APP_VERSION__` 演示如何在构建时注入 `package.json` 的版本号。在 TypeScript 源码中引用该常量时，可在 [`typings/index.d.ts`](typings/index.d.ts) 补充全局类型声明。

### 组件注册与 npm 分包

`weapp.components` 通过 `LocalComponentsResolver` 扫描 `src/components/`，并用 `VantResolver` 和 `TDesignResolver` 识别 `van-*`、`t-*` 标签。本地组件可以使用 [`index` 入口](src/components/demo-card/index.ts)，也可以使用[与目录同名的入口](src/components/same-name/same-name.ts)。页面 JSON 中已有的同名注册优先。

`weapp.npm` 默认开启依赖构建和缓存。小程序运行时用到的 npm 包应放进根目录 [`package.json`](package.json) 的 `dependencies`。配置专属分包依赖时，把 `weapp.npm.subPackages` 的键设为 [`src/app.json`](src/app.json) 中的分包 `root`。模板将 `mp-html` 分配给 `package-sub1`，因此它只供该分包使用。

### Tailwind 与预处理器

全局样式入口 [`src/app.scss`](src/app.scss) 包含 `@tailwind` 指令。[`tailwind.config.js`](tailwind.config.js) 定义主题与工具类，[`postcss.config.cjs`](postcss.config.cjs) 配置 Tailwind 和 Autoprefixer。

- `weapp.weappTwConfig.cssEntries` 指向全局样式入口的绝对路径。变更入口时请同步修改。
- `customAttributes` 让 `custom-class` 等匹配的属性值也参与类名处理，`px2rpx` 和 `rem2rpx` 开启对应单位转换。
- 在 Less 中，`@apply` 包含 `w-[750px]` 这类任意值时，可写成 `@apply ~"w-[750px]";`。SCSS 可以直接写 `@apply w-[750px];`。

### 静态资源与 CDN

`weapp.copy` 的 `source` 相对于 `srcRoot`，例如 `assets/tabbar` 对应 `src/assets/tabbar/`。

| `mode` | 开发构建 | 生产构建 |
| --- | --- | --- |
| `"local"` 或省略 | 复制到 `dist/` 下的对应路径 | 同开发构建 |
| `"server"` | 将引用改写为 Vite 开发服务器地址 | 按本地资源复制 |
| HTTP(S) 基础地址 | 改写引用并从配置的地址加载 | 同样改写，资源由 CDN 提供 |

模板对 TabBar 图标使用本地复制，对 `assets/cdn` 使用 `"server"`，开发端口配置为 `3000`。如果真机预览时需要加载开发服务器上的图片，手机须能访问终端显示的静态资源地址。

接入 CDN 时，可将 `mode` 改成自己的 CDN 基础地址。比如 `https://cdn.example.com/my-app` 会把 `/assets/cdn/images/logo.jpeg` 改写为 `https://cdn.example.com/my-app/assets/cdn/images/logo.jpeg`。上传文件时保留这段资源路径。

### 云函数

模板从 `project.config.json` 读取 `cloudfunctionRoot`，指向与 `src/` 同级的 `cloudfunction/`。`weapp.enableCloudCompile` 默认开启，构建器根据各云函数 `package.json` 的 `main` 查找同名 TS 入口，例如将 `get/index.ts` 编译成原目录下的 `get/index.js`。

```bash
pnpm exec weapp-dev cloud init hello
pnpm exec weapp-dev build cloud
```

第一条命令创建 `cloudfunction/hello/`，第二条单独编译云函数。模板采用默认的 `weapp.emptyOutDir` 设置，单独编译也会清空 `dist/`。需要继续预览小程序时，请运行 `pnpm build` 重新生成产物。

需要从小程序调用时，在微信开发者工具中将函数部署到自己的云环境，在小程序端初始化该环境后通过 `wx.cloud.callFunction` 调用。

## 常见问题

### 都让 AI 写代码了，为什么还用 TypeScript？

因为喜欢 TypeScript。

### 都让 AI 写代码了，为什么还要用构建工具？直接写 JavaScript 行不行？

可以直接写 JavaScript。如果不想让小程序源码上线后原样裸奔，建议还是做一下生产构建，顺手压缩代码，必要时再做混淆。这些操作能降低可读性，虽然保护作用有限（🤷‍♀️）。

### 为什么云函数的 JS 产物和 TS 源文件放在一起，云函数目录还要和 `src/` 同级？

这是模板配合微信开发者工具做的取舍。`project.config.json` 里的 `cloudfunctionRoot` 指定了云函数的部署根目录。模板把 `cloudfunction/` 放在 `src/` 旁边，构建时在每个云函数的 TS 入口旁生成 JS，部署时就能沿用原来的目录和入口配置。

我能想到 用 TS 写云函数的好处，可能只有可以复用 `src/` 里的业务类型定义，或复用能在云函数环境运行的函数。如果项目用不到云开发，可以关闭 `weapp.enableCloudCompile`。

### 支持小程序独立分包吗？

目前模板尚未处理独立分包的样式和 TypeScript 构建。如果你的项目依赖独立分包，请慎重考虑是否使用此模板。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 执行首次构建并监听后续文件变更 |
| `pnpm build` | 生成 `dist/` 中的生产产物，并编译已配置的云函数 |
| `pnpm lint` / `pnpm lint:fix` | 运行 Oxlint，或应用可自动修复的规则 |
| `pnpm fmt:check` / `pnpm fmt` | 检查格式，或运行 Oxfmt 和 WXML 的 Prettier 格式化 |

VS Code 的 [`.vscode/extensions.json`](.vscode/extensions.json) 列出了推荐扩展，[`.vscode/settings.json`](.vscode/settings.json) 配置了 WXML 的 Tailwind 提示和微信小程序 JSON Schema。

## 文档与反馈

- [weapp-dev 文档](https://reysun.github.io/weapp-dev/) · [完整配置项](https://github.com/ReySun/weapp-dev/blob/main/docs/config/weapp.md) · [CLI 命令](https://github.com/ReySun/weapp-dev/blob/main/docs/cli.md)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- 模板问题和改进建议欢迎提交 [Issue](https://github.com/ReySun/weapp-dev-template/issues) 或 [Pull Request](https://github.com/ReySun/weapp-dev-template/pulls)。
