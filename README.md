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

### [`vite.config.ts`](vite.config.ts) → 小程序构建配置

#### `weapp.copy` · 按资源目录选择打包方式

```ts
copy: [
  { source: "assets/tabbar" },
  { source: "assets/cdn", mode: "server" },
],
```

`source` 相对于 `srcRoot`，因此 `assets/tabbar` 对应 `src/assets/tabbar/`。JS、WXS 和 JSON 由构建器处理，`copy` 用来配置图片等静态资源。

| `mode` | `pnpm dev` | `pnpm build` |
| --- | --- | --- |
| 省略或设为 `"local"` | 保留原引用，复制到 `dist/` 下的对应路径。 | 同开发模式。 |
| `"server"` | 引用改写为开发服务器地址，跳过复制。 | 回退到 `local`，资源随小程序打包。 |
| HTTPS CDN 基础地址 | 引用改写为 CDN 地址，跳过复制。 | 同开发模式，并生成 `cdn-manifest.json` 供上传时核对。 |

模板的 TabBar 图标需要通过包内路径读取，所以保留 `local`。首页的 Logo 用来演示 `server`，本地开发时走资源服务器，生产包仍可直接使用内置图片。真机访问开发服务器时，手机与电脑需要处于同一局域网。

改写保留完整的源码引用路径。例如把 `mode` 设为 `"https://cdn.example.com/my-app"`，首页的 `/assets/cdn/images/logo.jpeg` 就会变成 `https://cdn.example.com/my-app/assets/cdn/images/logo.jpeg`。上传资源时按这段完整路径组织文件。可对照 [TabBar 图标配置](src/app.json)和[首页图片引用](src/pages/index/index.wxml)。

#### `weapp.npm` · 自动构建 npm 依赖并控制落包位置

```ts
npm: {
  enable: true,
  cache: true,
  subPackages: {
    "package-sub1": { dependencies: ["mp-html"] },
  },
},
```

- `enable: true` 让开发和生产构建通过 `miniprogram-ci` 处理根目录 `package.json` 的 `dependencies`。没有运行时依赖时会自动跳过这一步。
- `cache: true` 复用 npm 构建结果，`package.json` 变更后缓存失效。
- `subPackages` 的键匹配 `app.json` 中的分包 `root`。模板把 `mp-html` 声明在根目录的 `dependencies` 中，再分配给 `package-sub1`。生成的组件位于 `dist/package-sub1/miniprogram_npm/`，因为只有富文本页使用它。

接入同类分包依赖时，依次核对 [根目录依赖](package.json)、[分包的 `root`](src/app.json)、[`weapp.npm.subPackages`](vite.config.ts) 和[页面的 `usingComponents`](src/package-sub1/pages/rich/rich.json)。`npm` 决定依赖打到哪里，`usingComponents` 决定页面标签引用哪个组件。

#### `weapp.components` · 从 WXML 标签生成 `usingComponents`

```ts
components: [
  ...LocalComponentsResolver(["components"]),
  VantResolver(),
  TDesignResolver(),
],
```

| 首页标签 | 解析结果 |
| --- | --- |
| `<demo-card>` | 从 `src/components/` 扫描到 `/components/demo-card/index`。 |
| `<same-name>` | 从同一目录扫描到 `/components/same-name/same-name`，演示同名文件入口。 |
| `<van-button>` | 匹配 `van-*`，解析为 `@vant/weapp/button/index`。 |
| `<t-button>` | 匹配 `t-*`，解析为 `tdesign-miniprogram/button/button`。 |

遇到同名标签时，页面 JSON 中已有的注册优先，其后是本地扫描、用户 resolver、内置 Vant/TDesign。加本地组件目录时可以扩展 `LocalComponentsResolver` 的扫描列表。加其他组件库时，可以用 `match`、`from`、`template` 声明标签前缀和入口规则，也可以传函数解析路径。可对照 [首页 WXML](src/pages/index/index.wxml)、[首页 JSON](src/pages/index/index.json)和 [Vite 配置中的 resolver 示例](vite.config.ts)。

#### `weapp.weappTwConfig` · 将 Tailwind 类名和尺寸转换为小程序可用的样式

```ts
weappTwConfig: {
  logLevel: "silent",
  rem2rpx: true,
  px2rpx: true,
  customAttributes: {
    "*": [/[a-z]+Class|[^-\s]+-class|className/],
  },
  cssEntries: [path.resolve(import.meta.dirname, "./src/app.scss")],
},
```

这组配置由内置的 `weapp-tailwindcss` 读取。检测到 `tailwind.config.*` 或 `tailwindcss` 依赖时会启用，模板采用 Tailwind CSS v3。

- `cssEntries` 要填包含 `@tailwind` 指令的样式入口的绝对路径，这里是 [`src/app.scss`](src/app.scss)。更换全局样式入口时同步修改。
- `px2rpx` 和 `rem2rpx` 分别开启 `px` 和 `rem` 到 `rpx` 的转换。可以从 [首页 Less 示例](src/pages/index/index.less)里的 `width: 56px` 入手，在构建后的页面 WXSS 中查看转换结果。
- `customAttributes["*"]` 表示在任意标签上检查属性名，匹配正则的属性值也按 Tailwind 类名处理。例如 [首页 WXML](src/pages/index/index.wxml)中 Vant 按钮的 `custom-class="rounded-full shadow-lg mt-[24rpx]"` 会进入转换流程。
- `logLevel: "silent"` 关闭该插件的日志。

#### 其他构建配置

| 配置项 | 当前设置与原因 |
| --- | --- |
| `weapp.srcRoot`、`weapp.outDir` | 从 `src/` 读取 `app.json` 和源码，输出到 `dist/`，与微信开发者工具读取的目录对应。 |
| `server.port`、`server.open` | 资源服务器端口为 `3000`，关闭自动打开浏览器，因为预览入口是微信开发者工具。 |
| `resolve.alias` | 将 `@` 指向 `src/`，方便跨目录引用。修改时同步更新 [`tsconfig.json`](tsconfig.json) 的 `compilerOptions.paths`。 |
| `define.__APP_VERSION__` | 构建时注入 `package.json` 的 `version`。如果在 TypeScript 源码中引用该常量，可在 [`typings/index.d.ts`](typings/index.d.ts) 补充全局类型声明。 |

### 快速创建云函数

在仓库根目录运行：

```bash
pnpm exec weapp-dev cloud init hello
```

将 `hello` 换成你要创建的函数名。命令在 `cloudfunctionRoot` 下创建对应目录，并生成 TypeScript 入口和函数配置。模板中会生成 `cloudfunction/hello/`，可对照现有的 [`get` 云函数入口](cloudfunction/get/index.ts)和[依赖配置](cloudfunction/get/package.json)。开发构建会生成 `index.js`，需要远程调用时再将云函数部署到自己的微信云环境。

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
| `pnpm exec weapp-dev cloud init hello` | 在云函数目录下创建名为 `hello` 的 TypeScript 云函数。 |
| `pnpm lint` / `pnpm lint:fix` | 检查代码或应用可自动修复的规则。 |
| `pnpm fmt` / `pnpm fmt:check` | 格式化代码和 WXML，或只检查格式。 |

基于模板创建项目时，先设置 `project.config.json` 中的项目名和 AppID，再按功能保留示例页、组件库、分包与云函数。更换组件库时同步调整 `package.json` 依赖与 `weapp.components`。

更多构建选项见 [weapp-dev 文档](https://reysun.github.io/weapp-dev/)。
