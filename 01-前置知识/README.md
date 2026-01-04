# 第一章：前置知识储备

## 学习目标
- 掌握 Node.js 模块系统（CommonJS、ESM）
- 理解 AST（抽象语法树）基础
- 学习 Babel 解析器的使用
- 了解 Tapable 事件流机制

## 目录结构
```
01-前置知识/
├── 1.1-模块系统/
│   ├── commonjs-example.js      # CommonJS 示例
│   ├── esm-example.js           # ESM 示例
│   └── module-types.md          # 模块系统详解
├── 1.2-AST基础/
│   ├── ast-basic.js             # AST 基础示例
│   ├── ast-traverse.js          # AST 遍历示例
│   └── ast-transform.js         # AST 转换示例
├── 1.3-Babel解析器/
│   ├── parser-demo.js           # 解析器使用
│   ├── extract-imports.js       # 提取导入语句
│   └── extract-exports.js       # 提取导出语句
├── 1.4-Tapable事件/
│   ├── sync-hook.js             # 同步钩子
│   ├── async-hook.js            # 异步钩子
│   └── implement-hook.js        # 手动实现 Hook
└── 练习项目/
    └── dependency-analyzer.js    # 综合练习：依赖分析器
```

## 学习步骤
1. 按顺序学习每个子目录的内容
2. 运行每个示例代码，观察输出
3. 修改代码，尝试不同的场景
4. 完成综合练习项目

## 开始学习
进入 `1.1-模块系统/` 目录开始学习！

