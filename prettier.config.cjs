const path = require("path");

/**
 * @type {import('prettier').Config}
 */
module.exports = {
  plugins: [
    // 强制解析插件的绝对路径
    require.resolve("prettier-plugin-tailwindcss"),
  ],
  overrides: [
    {
      files: "*.wxml",
      options: {
        parser: "html",
        printWidth: 80,
        tailwindConfig: path.resolve(__dirname, "./tailwind.config.js"),
      },
    },
  ],
};
