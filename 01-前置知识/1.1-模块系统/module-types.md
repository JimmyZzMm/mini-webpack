# Node.js 模块系统详解

## 一、CommonJS（CJS）

### 特点
- **同步加载**：适合服务端
- **运行时加载**：代码执行时才确定模块内容
- **值拷贝**：导出的是值的拷贝，原模块变化不影响导入方
- **动态引入**：可以在条件语句中使用 require

### 语法
```javascript
// 导出
module.exports = { name: 'webpack' };
exports.version = '5.0.0';

// 导入
const webpack = require('./webpack');
```

### 原理
```javascript
// Node.js 会将模块包装成函数
(function(exports, require, module, __filename, __dirname) {
  // 你的模块代码
  module.exports = { name: 'webpack' };
});
```

---

## 二、ES Modules（ESM）

### 特点
- **静态分析**：编译时就能确定依赖关系
- **值引用**：导出的是值的引用，原模块变化会影响导入方
- **Tree Shaking**：可以进行无用代码删除
- **异步加载**：适合浏览器环境

### 语法
```javascript
// 导出
export const name = 'webpack';
export default class Webpack {}

// 导入
import Webpack, { name } from './webpack.js';
import * as webpack from './webpack.js';
```

---

## 三、关键区别

| 特性 | CommonJS | ES Modules |
|------|----------|------------|
| 加载时机 | 运行时 | 编译时 |
| 导出 | 值拷贝 | 值引用 |
| 动态导入 | 支持 | 需要 import() |
| Tree Shaking | 不支持 | 支持 |
| this 指向 | 当前模块 | undefined |
| 使用场景 | Node.js | 浏览器、现代工具 |

---

## 四、Webpack 如何处理模块

Webpack 需要理解两种模块系统，并将它们转换为浏览器可以执行的代码：

1. **解析**：分析 import/require 语句
2. **转换**：统一转换为 webpack 运行时格式
3. **打包**：生成最终的 bundle

我们在后续章节会详细实现这个过程！

