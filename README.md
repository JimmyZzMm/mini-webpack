# 从零实现 Webpack 5 学习项目

> 通过自己动手实现 Webpack 的核心功能，深入理解现代打包工具的工作原理

## 📖 项目简介

这是一个完整的 Webpack 学习项目，通过 **15 个章节**循序渐进地实现 Webpack 5 的核心功能。每个章节都包含：
- 📝 详细的理论讲解
- 💻 可运行的示例代码
- 🎯 实践练习项目
- 💡 关键概念总结

## 🎯 学习目标

- ✅ 深入理解 Webpack 的工作原理
- ✅ 掌握模块打包的核心技术
- ✅ 学会实现 Loader 和 Plugin
- ✅ 理解代码分割和优化策略
- ✅ 能够自己实现简化版的打包工具

## 📚 课程大纲

### ✅ 第一章：前置知识储备（已完成）

**学习内容：**
- 🔹 Node.js 模块系统（CommonJS vs ESM）
- 🔹 AST 抽象语法树基础
- 🔹 Babel 解析器使用
- 🔹 Tapable 事件系统

**文件结构：**
```
01-前置知识/
├── 1.1-模块系统/
│   ├── commonjs-example.js      ✅ CommonJS 详解
│   ├── esm-example.js           ✅ ESM 详解
│   └── module-types.md          ✅ 模块系统对比
├── 1.2-AST基础/
│   ├── ast-basic.js             ✅ AST 基础知识
│   └── ast-traverse.js          ✅ AST 遍历详解
├── 1.3-Babel解析器/
│   └── extract-imports.js       ✅ 提取模块依赖
├── 1.4-Tapable事件/
│   ├── sync-hook.js             ✅ 同步钩子
│   ├── async-hook.js            ✅ 异步钩子
│   └── implement-hook.js        ✅ 手动实现 Hook
└── 练习项目/
    └── dependency-analyzer.js    ✅ 综合练习：依赖分析器
```

**学习时长：** 约 3-4 小时

---

### 🔜 第二章：基础打包器（即将开始）

实现一个最简单的模块打包器，理解打包的核心流程：

- [ ] 依赖图构建
- [ ] 模块解析
- [ ] 代码生成
- [ ] 运行时代码

---

### 🔜 第三章：Loader 系统

实现 Webpack 的 Loader 机制：

- [ ] Loader 执行流程
- [ ] 实现常用 Loader
- [ ] Pitch Loader
- [ ] Loader Context API

---

### 🔜 第四章：Plugin 系统

实现完整的插件架构：

- [ ] Compiler 对象
- [ ] Compilation 对象
- [ ] 生命周期钩子
- [ ] 常用插件实现

---

### 🔜 后续章节预告

- 第五章：代码分割
- 第六章：动态导入
- 第七章：资源模块
- 第八章：Tree Shaking
- 第九章：持久化缓存
- 第十章：HMR 热更新
- 第十一章：模块联邦
- 第十二章：性能优化
- ...

## 🚀 快速开始

### 1. 安装依赖

```bash
cd /Users/lijingze/Desktop/webpack-learn
npm install
```

### 2. 开始学习第一章

```bash
cd 01-前置知识
cat 快速开始.md
```

### 3. 运行示例

```bash
# CommonJS 示例
node 1.1-模块系统/commonjs-example.js

# AST 基础
node 1.2-AST基础/ast-basic.js

# Tapable 钩子
node 1.4-Tapable事件/sync-hook.js

# 综合练习
node 练习项目/dependency-analyzer.js
```

## 📊 学习进度

```
[████████████████░░░░░░░░░░░░░░░░░░░░] 15%

✅ 第一章：前置知识储备
⏳ 第二章：基础打包器
⏳ 第三章：Loader 系统
⏳ 第四章：Plugin 系统
⏳ 第五章：代码分割
⏳ ...
```

## 💡 学习建议

1. **按顺序学习**：每章都是下一章的基础
2. **动手实践**：运行每个示例，修改代码测试
3. **完成练习**：每章的练习项目很重要
4. **记笔记**：记录关键概念和自己的理解
5. **查阅源码**：对比 Webpack 源码，加深理解

## 🎓 学完后你将掌握

- ✅ Webpack 的完整工作流程
- ✅ 如何解析和转换代码
- ✅ 如何构建依赖图
- ✅ 如何实现 Loader 和 Plugin
- ✅ 如何优化打包性能
- ✅ 模块联邦等高级特性

## 🔧 技术栈

- **Node.js** >= 12.0.0
- **@babel/parser** - 代码解析
- **@babel/traverse** - AST 遍历
- **@babel/generator** - 代码生成
- **tapable** - 事件系统

## 📖 推荐资源

- [Webpack 官方文档](https://webpack.js.org/)
- [Babel 官方文档](https://babeljs.io/)
- [Tapable 源码](https://github.com/webpack/tapable)
- [AST Explorer](https://astexplorer.net/)

## 🤝 贡献

欢迎提出建议和改进！

## 📝 许可

MIT License

---

## 🎉 当前状态

**第一章已完成！** 你已经学习了：

- ✅ CommonJS 和 ESM 的区别
- ✅ AST 的解析和遍历
- ✅ 如何提取模块依赖
- ✅ Tapable 事件系统
- ✅ 如何构建依赖图

**立即开始：**

```bash
cd 01-前置知识
node 练习项目/dependency-analyzer.js
```

看看你实现的依赖分析器如何工作！

准备好了吗？开始你的 Webpack 学习之旅吧！🚀

