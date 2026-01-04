/**
 * CommonJS 模块系统示例
 * 运行：node commonjs-example.js
 */

// ==================== 示例 1：基本导出和导入 ====================
console.log('===== 示例 1：基本导出和导入 =====\n');

// 模拟一个模块文件
const mathModule = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  PI: 3.14159
};

// CommonJS 导出方式 1：module.exports
// module.exports = mathModule;

// CommonJS 导出方式 2：exports.xxx（本质是 module.exports 的引用）
const myExports = {};
const myModule = { exports: myExports };

myExports.add = mathModule.add;
myExports.subtract = mathModule.subtract;
myExports.PI = mathModule.PI;

// 导入（模拟 require）
const math = myModule.exports;
console.log('math.add(5, 3) =', math.add(5, 3));
console.log('math.PI =', math.PI);

// ==================== 示例 2：值拷贝特性 ====================
console.log('\n===== 示例 2：值拷贝特性 =====\n');

let counter = 0;
const counterModule = {
  counter,
  increment: () => {
    counter++;
    console.log('模块内部 counter:', counter);
  }
};

// 导出 counter
const exportedCounter = counterModule.counter;
console.log('导出的 counter:', exportedCounter); // 0

// 修改模块内部的 counter
counterModule.increment(); // 模块内部 counter: 1
console.log('导出的 counter（未变化）:', exportedCounter); // 还是 0

console.log('💡 这证明了 CommonJS 导出的是值的拷贝！');

// ==================== 示例 3：动态加载 ====================
console.log('\n===== 示例 3：动态加载 =====\n');

function loadModule(moduleName) {
  if (moduleName === 'math') {
    // 可以在条件语句中动态 require
    return {
      add: (a, b) => a + b
    };
  } else if (moduleName === 'string') {
    return {
      toUpper: (str) => str.toUpperCase()
    };
  }
}

const dynamicModule = loadModule('math');
console.log('动态加载的模块:', dynamicModule);
console.log('dynamicModule.add(10, 20) =', dynamicModule.add(10, 20));

// ==================== 示例 4：循环依赖 ====================
console.log('\n===== 示例 4：循环依赖处理 =====\n');

// 模拟 a.js
const moduleA = {
  name: 'Module A',
  exports: {}
};

moduleA.exports.name = moduleA.name;
moduleA.exports.getB = () => {
  // 这里会引用 B，但 B 可能还没完全加载
  return moduleB.exports;
};

// 模拟 b.js（依赖 A）
const moduleB = {
  name: 'Module B',
  exports: {}
};

moduleB.exports.name = moduleB.name;
moduleB.exports.getA = () => {
  return moduleA.exports;
};

// 现在完成加载
console.log('A 模块:', moduleA.exports.name);
console.log('B 模块:', moduleB.exports.name);
console.log('A 引用 B:', moduleA.exports.getB().name);
console.log('B 引用 A:', moduleB.exports.getA().name);

// ==================== 示例 5：模块缓存 ====================
console.log('\n===== 示例 5：模块缓存机制 =====\n');

// Node.js 会缓存模块，多次 require 同一个模块只会执行一次
const moduleCache = {};

function customRequire(modulePath) {
  // 如果缓存中有，直接返回
  if (moduleCache[modulePath]) {
    console.log(`📦 从缓存加载: ${modulePath}`);
    return moduleCache[modulePath];
  }
  
  // 否则加载并缓存
  console.log(`🔄 首次加载: ${modulePath}`);
  const module = { exports: {} };
  
  // 模拟模块执行
  module.exports = { loaded: true, path: modulePath };
  
  // 缓存模块
  moduleCache[modulePath] = module.exports;
  return module.exports;
}

customRequire('./math.js');
customRequire('./math.js'); // 第二次从缓存加载
customRequire('./string.js');

// ==================== 总结 ====================
console.log('\n===== CommonJS 核心特点总结 =====');
console.log('✅ 同步加载，适合服务端');
console.log('✅ 运行时加载，可以动态 require');
console.log('✅ 导出值的拷贝');
console.log('✅ 模块会被缓存');
console.log('✅ 可以在条件语句中使用');

