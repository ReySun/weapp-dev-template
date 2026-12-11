# weapp-dev-template

基于 `weapp-dev` 的微信原生小程序模板。源码使用 WXML、TypeScript 和 SCSS／Less，构建后由微信开发者工具加载。首页、日志页和富文本分包提供可直接运行的配置示例。

## 技术栈

- **weapp-dev** 用于微信原生小程序开发和构建。
- **Tailwind CSS** 支持 WXML 类名，以及 Less、SCSS、PostCSS 等样式流程。
- **样式优先使用 Sass（SCSS）**。在 Less 中，`@apply` 使用 `w-[750px]` 这类任意值时需要用 `~""` 转义，SCSS 可以直接写。可参考 [首页 Less 示例](src/pages/index/index.less)。
- **Vite + tsdown + TypeScript** 提供构建和类型支持。
- **Oxfmt** 负责格式化，**Oxlint** 负责代码检查。
- **Prettier** 单独格式化 WXML，因为 OXC 不支持 WXML。

## 特性

- 开发模式监听文件变更，生产构建输出到 `dist/`。
- 自动注册本地组件、Vant Weapp 和 TDesign 组件。
- 自动构建并缓存小程序 npm 依赖，支持分包专属依赖。普通分包示例使用 `mp-html`。
- 支持静态资源复制，以及开发服务器和 CDN 路径改写。
- 支持 Tailwind 类名转换及 `px`、`rem` 转 `rpx`。
- **云函数支持 TypeScript**。例如 `package.json` 的 `main` 为 `index.js` 时，`weapp-dev` 会把同目录的 `index.ts` 编译为 `index.js`，开发时也会监听变更。云函数与小程序源码独立构建，`weapp-dev` 会校验两者是否为同一父目录下的不同目录，因此 `cloudfunction/` 必须与 `src/` 同级，否则会跳过云函数编译。
- **独立分包暂无视频演示。**

## 快速开始

准备 Node.js 24.15+（24.x）、pnpm 和微信开发者工具。在模板仓库根目录执行：

```bash
pnpm install
pnpm dev
```

首次构建生成 `dist/` 后，用微信开发者工具导入**仓库根目录**。工具会读取根目录的 `project.config.json`，再从 `dist/` 加载小程序。开发时保持 `pnpm dev` 运行，在 `src/` 修改源码。真机预览或上传前，换成当前账号有权限的 AppID。

可在首页查看本地组件、Vant 和 TDesign 的注册示例，从「打开分包页面」体验富文本，从底部「日志」查看保存在本地的启动记录。

## 配置与取舍

### `project.config.json` → 开发者工具读取哪些目录

- `miniprogramRoot` 和 `srcMiniprogramRoot` 都指向 `dist/`，与 Vite 的 `weapp.outDir` 对应。这样微信开发者工具直接读取编译好的 JS、WXSS 和小程序 npm 产物。修改输出目录时同步更新这两项。
- `cloudfunctionRoot` 指向 `cloudfunction/`，云函数与小程序分别构建和部署。模板中的 `cloudfunction/get/package.json` 将 `main` 设为 `index.js`，`weapp-dev` 会将同目录的 `index.ts` 编译到该入口，开发模式也会监听变更。构建要求云函数根目录与小程序源码目录是同一父目录下的不同目录，移动时保持两者同级。
- `appid` 和 `projectname` 是新项目接手时应替换的配置。需要云开发时，将 [get 云函数](cloudfunction/get/index.ts) 部署到自己的云环境，并在小程序端初始化该环境后调用。示例返回调用参数和微信上下文中的标识。

### `vite.config.ts` → 源码、组件、分包依赖和资源

| 配置项 | 当前设置与原因 |
| --- | --- |
| `weapp.srcRoot`、`weapp.outDir` | 从 `src/` 读取 `app.json` 和页面源码，输出到 `dist/`。开发和生产共用这套目录约定，由 `weapp-dev` 通过 Vite 和 tsdown 完成构建。 |
| `weapp.components` | 扫描 `src/components/`，并用 Vant、TDesign resolver 识别 `van-*`、`t-*`。这样在 WXML 里写组件标签即可生成对应的 `usingComponents`。页面 JSON 已有的显式声明优先。可对照 [首页 WXML](src/pages/index/index.wxml)。 |
| `weapp.npm.enable`、`weapp.npm.cache` | 自动构建小程序 npm 依赖，并缓存构建结果，减少重复处理。使用模板脚本生成产物即可。 |
| `weapp.npm.subPackages` | 将 `mp-html` 只打进 `package-sub1` 的 `miniprogram_npm/`，因为只有富文本分包使用它，可以减少主包体积。配置键与 `app.json` 中分包的 `root` 对应。 |
| `weapp.copy` | `assets/tabbar` 直接复制，供 TabBar 的本地图标路径使用。`assets/cdn` 设为 `server`，开发时改写为本地资源服务器地址，生产构建自动回退为复制。 |
| `server.port`、`server.open` | 资源服务器端口设为 `3000`，关闭自动打开浏览器，因为预览入口是微信开发者工具。真机访问该服务器时，确保手机能通过局域网访问开发电脑。 |
| `resolve.alias` | 将 `@` 指向 `src/`，方便跨目录引用。修改别名时同步更新 `tsconfig.json` 的 `compilerOptions.paths`，使编辑器与构建解析一致。 |
| `define.__APP_VERSION__` | 构建时注入 `package.json` 的 `version`，让应用与包元数据共用版本号。如果在 TypeScript 源码中引用该常量，可在 [typings/index.d.ts](typings/index.d.ts) 补充全局类型声明。 |

如果静态资源已经托管到 CDN，可把对应 `weapp.copy` 条目的 `mode` 改成 HTTPS 基础地址。构建会改写资源引用并跳过本地复制，生产构建会生成 `cdn-manifest.json` 供上传时核对。CDN 上的文件应与改写后的路径一致，例如 `/assets/cdn/images/logo.jpeg` 会保留这段路径。

### 开发检查配置 → 团队如何统一格式和规则

- `tsconfig.json` 开启严格类型规则，引入 `miniprogram-api-typings`，让编辑器识别 `wx`、`App` 和 `Component` 等原生 API。
- `oxlint.config.ts` 保留默认检查规则，作为模板的代码检查起点。`oxfmt.config.ts` 启用 import 排序，统一代码格式。
- `prettier.config.cjs` 为 WXML 指定 HTML 解析器，让 WXML 也能纳入统一的格式化流程。`package.json` 的 `fmt` 和 `fmt:check` 会依次运行 Oxfmt 与 WXML 的 Prettier 命令。
- `.vscode/settings.json` 为微信配置文件指定 JSON Schema。`.vscode/extensions.json` 列出了配套扩展，便于新成员获得一致的编辑体验。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 启动开发构建并监听文件变更。 |
| `pnpm build` | 生成生产构建，供预览或上传。 |
| `pnpm lint` / `pnpm lint:fix` | 检查代码或应用可自动修复的规则。 |
| `pnpm fmt` / `pnpm fmt:check` | 格式化代码和 WXML，或只检查格式。 |

基于模板创建项目时，先设置 `project.config.json` 中的项目名和 AppID，再按功能保留示例页、组件库、分包与云函数。更换组件库时同步调整 `package.json` 依赖与 `weapp.components`。

更多构建选项见 [weapp-dev 文档](https://reysun.github.io/weapp-dev/)。
