/**
 * ES Modules 模块系统示例
 * 运行：node esm-example.js
 * 注意：需要在 package.json 中添加 "type": "module" 或使用 .mjs 扩展名
 */

// ==================== 示例 1：基本导出和导入 ====================
console.log('===== 示例 1：ES Modules 导出方式 =====\n');

// 方式 1：命名导出（Named Export）
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const PI = 3.14159;

// export { add, subtract, PI }; // 实际导出语法

// 方式 2：默认导出（Default Export）
class Calculator {
  add(a, b) { return a + b; }
  subtract(a, b) { return a - b; }
}

// export default Calculator; // 实际导出语法

console.log('✅ ESM 支持两种导出方式：');
console.log('   1. 命名导出：export { add, subtract }');
console.log('   2. 默认导出：export default Calculator');

// ==================== 示例 2：值引用特性（重要！）====================
console.log('\n===== 示例 2：值引用特性 =====\n');

// 模拟 ESM 的引用特性
let counter = { value: 0 }; // 用对象模拟引用

const counterModule = {
  counter,
  increment: () => {
    counter.value++;
    console.log('模块内部 counter:', counter.value);
  },
  getCounter: () => counter.value
};

// ESM 导出的是引用
const importedCounter = counterModule.counter;
console.log('初始 counter:', importedCounter.value); // 0

// 修改模块内部的值
counterModule.increment(); // 1
console.log('导入的 counter（已变化）:', importedCounter.value); // 1

counterModule.increment(); // 2
console.log('导入的 counter（再次变化）:', importedCounter.value); // 2

console.log('💡 这证明了 ESM 导出的是值的引用（live binding）！');

// ==================== 示例 3：静态分析特性 ====================
console.log('\n===== 示例 3：静态分析（编译时确定）=====\n');

console.log('❌ ESM 不支持这样的动态导入：');
console.log('   if (condition) { import "./module.js"; } // 语法错误！');
console.log('');
console.log('✅ 但支持动态 import()：');
console.log('   const module = await import("./module.js");');
console.log('');
console.log('💡 正因为静态分析，才能实现 Tree Shaking！');

// ==================== 示例 4：导入方式对比 ====================
console.log('\n===== 示例 4：多种导入方式 =====\n');

// 模拟不同的导入方式
const mathModule = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  default: class Calculator {}
};

console.log('导入方式 1：命名导入');
console.log('   import { add, subtract } from "./math.js"');
const { add: add1, subtract: subtract1 } = mathModule;
console.log('   add(5, 3) =', add1(5, 3));

console.log('\n导入方式 2：重命名导入');
console.log('   import { add as sum } from "./math.js"');
const { add: sum } = mathModule;
console.log('   sum(5, 3) =', sum(5, 3));

console.log('\n导入方式 3：命名空间导入');
console.log('   import * as math from "./math.js"');
const math = mathModule;
console.log('   math.multiply(5, 3) =', math.multiply(5, 3));

console.log('\n导入方式 4：默认导入');
console.log('   import Calculator from "./math.js"');
const Calculator2 = mathModule.default;
console.log('   Calculator =', Calculator2.name);

console.log('\n导入方式 5：混合导入');
console.log('   import Calculator, { add, subtract } from "./math.js"');

// ==================== 示例 5：Tree Shaking 原理 ====================
console.log('\n===== 示例 5：Tree Shaking 如何工作 =====\n');

const utilsModule = {
  usedFunction: () => console.log('我被使用了'),
  unusedFunction: () => console.log('我没被使用'),
  alsoUnused: () => console.log('我也没被使用')
};

// 假设我们只导入了 usedFunction
const { usedFunction } = utilsModule;

console.log('📦 模块导出了 3 个函数');
console.log('📥 但只导入了 usedFunction');
console.log('🌳 Tree Shaking 会删除 unusedFunction 和 alsoUnused');
console.log('💡 这在 CommonJS 中做不到，因为它是运行时加载！');

usedFunction();

// ==================== 示例 6：循环依赖处理 ====================
console.log('\n===== 示例 6：ESM 的循环依赖处理 =====\n');

// ESM 对循环依赖的处理更优雅
// 因为是引用，即使循环依赖也能正确工作

console.log('ESM 的循环依赖处理更好：');
console.log('  - 模块导出的是引用（live binding）');
console.log('  - 可以在模块完全加载前就建立引用关系');
console.log('  - 避免了 CommonJS 中的 undefined 问题');

// ==================== 示例 7：顶层 await（ES2022）====================
console.log('\n===== 示例 7：顶层 await =====\n');

console.log('ESM 支持顶层 await（CommonJS 不支持）：');
console.log('');
console.log('  // 可以直接在模块顶层使用 await');
console.log('  const data = await fetch("/api/data");');
console.log('  export default data;');
console.log('');
console.log('💡 Webpack 5 也支持这个特性！');

// ==================== 示例 8：this 的区别 ====================
console.log('\n===== 示例 8：this 的区别 =====\n');

console.log('CommonJS 中：');
console.log('  this === module.exports // true');
console.log('  this === exports // true');
console.log('');
console.log('ES Modules 中：');
console.log('  this === undefined // true');
console.log('  （在模块顶层）');

// ==================== 总结对比 ====================
console.log('\n===== ESM vs CommonJS 总结 =====\n');

const comparison = [
  { feature: '加载时机', commonjs: '运行时', esm: '编译时' },
  { feature: '导出类型', commonjs: '值拷贝', esm: '值引用' },
  { feature: '静态分析', commonjs: '❌', esm: '✅' },
  { feature: 'Tree Shaking', commonjs: '❌', esm: '✅' },
  { feature: '动态导入', commonjs: '✅ require()', esm: '✅ import()' },
  { feature: '顶层 await', commonjs: '❌', esm: '✅' },
  { feature: '循环依赖', commonjs: '⚠️ 可能有问题', esm: '✅ 处理更好' },
  { feature: '浏览器支持', commonjs: '❌', esm: '✅' }
];

console.table(comparison);

console.log('\n💡 关键点：');
console.log('1. ESM 的静态结构使得 Tree Shaking 成为可能');
console.log('2. ESM 导出引用，使得循环依赖处理更优雅');
console.log('3. Webpack 需要同时理解两种模块系统');
console.log('4. 我们后续会实现如何解析和转换这些模块！');

