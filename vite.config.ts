import path from "node:path";
import { fileURLToPath } from "node:url";

import { normalizePath } from "vite";
import { defineConfig, LocalComponentsResolver, TDesignResolver, VantResolver } from "weapp-dev/config";

import pkg from "./package.json" with { type: "json" };

const SRC_ROOT = "src";
const OUT_DIR = "dist";

export default defineConfig({
  weapp: {
    srcRoot: SRC_ROOT, // app.json 所在目录，默认 'src'
    outDir: OUT_DIR, // 输出目录，默认 'dist'
    // emptyOutDir: true,       // 每次构建前清空输出目录，默认 true
    // format: "esm",           // TS 输出格式，默认 esm（开发者工具开「增强编译」即可）
    // logLevel: "info",        // 日志级别：info | warn | error | silent

    // ---------------------------------------------------------------
    // 静态资源复制（语法同 tsdown copy）
    // 注意：js / wxs / json 已由内部逻辑处理，不要在 copy 里重复配置
    // ---------------------------------------------------------------
    copy: [{ from: `${SRC_ROOT}/assets/**/*.{png,jpg,jpeg}`, flatten: false }],

    // ---------------------------------------------------------------
    // npm 依赖构建（miniprogram-ci）
    // package.json 的 dependencies 非空即自动执行；subPackages 可把
    // 依赖只打进对应子包（子包名须与 app.json subPackages[].root 一致）
    // ---------------------------------------------------------------
    npm: {
      enable: true, // 默认 true；没有 dependencies 时自动跳过
      cache: true, // 缓存 miniprogram-ci 构建结果，package.json 变更自动失效
      subPackages: {
        "package-sub1": { dependencies: ["mp-html"] }, // mp-html 只进 sub1 分包
      },
    },

    // ---------------------------------------------------------------
    // 静态资源 CDN 外置
    // 命中 dirs 的【绝对路径】（/assets/cdn/*）在 WXML/WXSS/JS 中被改写；
    // 生产用 url 前缀，开发默认不替换（兜底复制进 dist）。
    // tabbar 图标等包内必需资源不要放进 dirs！
    // ---------------------------------------------------------------
    // cdn: {
    //   dirs: ["assets/cdn"], // 相对 srcRoot
    //   url: "https://cdn.example.com/my-project", // 生产 CDN 前缀，上传时保持目录层级
    //   dev: {
    //     enabled: true, // true 时开发环境替换为 Vite Dev Server 地址（真机需同局域网）
    //     // prefix: "http://192.168.1.100:3000", // 自定义开发前缀，默认自动取局域网 IP
    //   },
    // },

    // ---------------------------------------------------------------
    // 组件自动注册（默认 'auto'，即下面前三个 resolver）
    // 优先级：页面 JSON 已注册 > 本地组件扫描 > 用户 resolvers > 内置 Vant/TDesign
    // ---------------------------------------------------------------
    components: [
      ...LocalComponentsResolver(["components"]), // 可扫描多个本地目录
      VantResolver(), // <van-*> → @vant/weapp/{name}/index
      TDesignResolver(), // <t-*> → tdesign-miniprogram/{name}/{name}
      // VantResolver({ from: "vant-weapp" }),       // 手动复制 vant 源码到 src 时
      // { match: "nut-", from: "@nutui/nutui-miniprogram", template: "{name}/index" },
      // (tag: string) => tag.startsWith("custom-") ? `/custom/${tag}/index` : undefined,
    ],

    // ---------------------------------------------------------------
    // weapp-tailwindcss（内置，Tailwind 自动检测启用：存在
    // tailwind.config.* 或依赖了 tailwindcss。仅支持 tailwindcss v3）
    // ---------------------------------------------------------------
    weappTwConfig: {
      logLevel: "silent",
      rem2rpx: true, // rem → rpx
      px2rpx: true, // px → rpx（见 src/app.scss 与 dist/app.wxss 的转换示例）
      customAttributes: {
        // 任何标签上匹配这些名字的属性值都按 Tailwind 类名处理
        "*": [/[a-z]+Class|[^-\s]+-class|className/],
      },
      cssEntries: [
        // @tailwind 指令所在入口样式的绝对路径，必须有
        path.resolve(import.meta.dirname, "./src/app.scss"),
      ],
    },
  },

  // ---------------------------------------------------------------
  // 全局常量替换（构建期静态替换，透传 tsdown）
  // 源码中直接用 __APP_VERSION__，类型声明见 src/typings/index.d.ts
  // ---------------------------------------------------------------
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },

  css: {
    preprocessorOptions: {
      less: {
        // additionalData: `@import "${SRC_ROOT}/styles/mixins/index.less";`,
      },
    },
  },

  // 开发服务器配置（CDN dev.enabled 时的资源服务也用它）
  server: {
    port: 3000,
    open: false, // 小程序开发不需要打开浏览器
  },

  // 路径别名，作用于 TS 编译（推荐对象形式）
  resolve: {
    alias: {
      "@": normalizePath(fileURLToPath(new URL(`./${SRC_ROOT}`, import.meta.url))),
    },
  },
});
