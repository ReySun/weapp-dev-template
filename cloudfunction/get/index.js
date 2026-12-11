Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if ((from && typeof from === "object") || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except) {
        desc = __getOwnPropDesc(from, key);
        __defProp(to, key, {
          get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
          enumerable: !desc || desc.enumerable,
        });
      }
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (
  (target = mod != null ? __create(__getProtoOf(mod)) : {}),
  __copyProps(
    isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default")
      ? __defProp(target, "default", {
          value: mod,
          enumerable: true,
        })
      : target,
    mod,
  )
);
let wx_server_sdk = require("wx-server-sdk");
wx_server_sdk = __toESM(wx_server_sdk);
// index.ts
wx_server_sdk.default.init({ env: wx_server_sdk.default.DYNAMIC_CURRENT_ENV });
const main = async (event, _context) => {
  const wxContext = wx_server_sdk.default.getWXContext();
  return {
    event,
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  };
};
exports.main = main;
