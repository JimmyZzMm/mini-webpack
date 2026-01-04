/**
 * Tapable 同步钩子详解
 * Webpack 的插件系统就是基于 Tapable！
 * 运行：node sync-hook.js
 */

const { SyncHook, SyncBailHook, SyncWaterfallHook, SyncLoopHook } = require('tapable');

console.log('===== Tapable 是什么？ =====\n');
console.log('Tapable 是 Webpack 的核心库，提供了事件发布-订阅机制');
console.log('Webpack 的整个生命周期都是通过 Tapable 管理的');
console.log('插件通过监听钩子来介入构建流程\n');

// ==================== 示例 1：SyncHook 基础用法 ====================
console.log('===== 示例 1：SyncHook（最基本的同步钩子）=====\n');

class Car {
  constructor() {
    // 创建钩子，定义参数
    this.hooks = {
      accelerate: new SyncHook(['speed']),
      brake: new SyncHook(['force'])
    };
  }
  
  go(speed) {
    console.log('🚗 汽车开始行驶...');
    this.hooks.accelerate.call(speed);
  }
  
  stop(force) {
    console.log('🚗 汽车开始刹车...');
    this.hooks.brake.call(force);
  }
}

const myCar = new Car();

// 插件1：监听加速事件
myCar.hooks.accelerate.tap('LoggerPlugin', (speed) => {
  console.log(`  [日志] 当前速度: ${speed} km/h`);
});

// 插件2：也监听加速事件
myCar.hooks.accelerate.tap('SpeedLimitPlugin', (speed) => {
  if (speed > 120) {
    console.log('  [限速] ⚠️  超速了！');
  } else {
    console.log('  [限速] ✅ 速度正常');
  }
});

// 插件3：监听刹车事件
myCar.hooks.brake.tap('BrakePlugin', (force) => {
  console.log(`  [刹车] 刹车力度: ${force}`);
});

console.log('触发钩子：\n');
myCar.go(100);
console.log();
myCar.go(150);
console.log();
myCar.stop(80);

console.log('\n💡 注意：所有插件都会按顺序执行，互不影响');

// ==================== 示例 2：SyncBailHook（可中断的钩子）====================
console.log('\n\n===== 示例 2：SyncBailHook（返回非 undefined 则中断）=====\n');

class Validator {
  constructor() {
    this.hooks = {
      validate: new SyncBailHook(['value'])
    };
  }
  
  check(value) {
    console.log(`检查值: ${value}`);
    const result = this.hooks.validate.call(value);
    
    if (result !== undefined) {
      console.log(`❌ 验证失败: ${result}`);
      return false;
    } else {
      console.log('✅ 验证通过');
      return true;
    }
  }
}

const validator = new Validator();

// 验证器1：检查是否为数字
validator.hooks.validate.tap('NumberValidator', (value) => {
  console.log('  [验证1] 检查是否为数字...');
  if (typeof value !== 'number') {
    return '必须是数字'; // 返回错误信息，中断后续验证
  }
  // 返回 undefined，继续执行
});

// 验证器2：检查范围
validator.hooks.validate.tap('RangeValidator', (value) => {
  console.log('  [验证2] 检查范围...');
  if (value < 0 || value > 100) {
    return '必须在 0-100 之间'; // 返回错误信息，中断
  }
});

// 验证器3：可能不会执行
validator.hooks.validate.tap('PositiveValidator', (value) => {
  console.log('  [验证3] 检查是否为正数...');
  if (value <= 0) {
    return '必须是正数';
  }
});

console.log('测试 1：');
validator.check(50);

console.log('\n测试 2（会在第一个验证器中断）：');
validator.check('abc');

console.log('\n测试 3（会在第二个验证器中断）：');
validator.check(150);

console.log('\n💡 SyncBailHook 适用于需要提前中断的场景');

// ==================== 示例 3：SyncWaterfallHook（瀑布钩子）====================
console.log('\n\n===== 示例 3：SyncWaterfallHook（传递返回值）=====\n');

class Compiler {
  constructor() {
    this.hooks = {
      processCode: new SyncWaterfallHook(['source'])
    };
  }
  
  compile(code) {
    console.log('原始代码:', code);
    const result = this.hooks.processCode.call(code);
    console.log('最终代码:', result);
    return result;
  }
}

const compiler = new Compiler();

// 插件1：添加注释
compiler.hooks.processCode.tap('AddCommentPlugin', (source) => {
  console.log('\n[插件1] 添加注释');
  return `/* 编译开始 */\n${source}`;
});

// 插件2：转换代码（接收上一个插件的返回值）
compiler.hooks.processCode.tap('TransformPlugin', (source) => {
  console.log('[插件2] 转换 const 为 var');
  return source.replace(/const/g, 'var');
});

// 插件3：压缩代码
compiler.hooks.processCode.tap('MinifyPlugin', (source) => {
  console.log('[插件3] 移除空行');
  return source.replace(/\n+/g, '\n');
});

compiler.compile('const x = 1;\nconst y = 2;');

console.log('\n💡 每个插件都会接收上一个插件的返回值');
console.log('   这就像水流一样，从上往下传递！');

// ==================== 示例 4：SyncLoopHook（循环钩子）====================
console.log('\n\n===== 示例 4：SyncLoopHook（循环执行）=====\n');

class Task {
  constructor() {
    this.hooks = {
      retry: new SyncLoopHook(['attempt'])
    };
  }
  
  run() {
    console.log('开始执行任务...\n');
    let attempt = 0;
    
    // call 会不断循环，直到所有监听器都返回 undefined
    this.hooks.retry.call(attempt);
    
    console.log('\n任务完成！');
  }
}

const task = new Task();

let count = 0;

task.hooks.retry.tap('RetryPlugin', (attempt) => {
  count++;
  console.log(`[重试 ${count}] 尝试执行任务...`);
  
  if (count < 3) {
    console.log('  失败，需要重试');
    return true; // 返回非 undefined，继续循环
  } else {
    console.log('  成功！');
    return undefined; // 返回 undefined，停止循环
  }
});

task.run();

console.log('\n💡 SyncLoopHook 适用于需要重试的场景');

// ==================== 示例 5：模拟 Webpack 的编译流程 ====================
console.log('\n\n===== 示例 5：模拟 Webpack 编译流程 =====\n');

class SimpleWebpack {
  constructor() {
    this.hooks = {
      beforeRun: new SyncHook(['compiler']),
      run: new SyncHook(['compiler']),
      beforeCompile: new SyncHook(['params']),
      compile: new SyncHook(['params']),
      make: new SyncHook(['compilation']),
      afterCompile: new SyncHook(['compilation']),
      emit: new SyncHook(['compilation']),
      done: new SyncHook(['stats'])
    };
  }
  
  run() {
    console.log('🔨 开始构建...\n');
    
    this.hooks.beforeRun.call(this);
    this.hooks.run.call(this);
    
    const params = { entry: './src/index.js' };
    this.hooks.beforeCompile.call(params);
    this.hooks.compile.call(params);
    
    const compilation = { modules: [], chunks: [], assets: {} };
    this.hooks.make.call(compilation);
    this.hooks.afterCompile.call(compilation);
    
    this.hooks.emit.call(compilation);
    
    const stats = { errors: [], warnings: [], time: 100 };
    this.hooks.done.call(stats);
    
    console.log('\n✅ 构建完成！');
  }
}

const webpack = new SimpleWebpack();

// 插件1：日志插件
class LoggerPlugin {
  apply(compiler) {
    compiler.hooks.beforeRun.tap('LoggerPlugin', () => {
      console.log('[日志] 准备开始构建');
    });
    
    compiler.hooks.done.tap('LoggerPlugin', (stats) => {
      console.log(`[日志] 构建完成，耗时 ${stats.time}ms`);
    });
  }
}

// 插件2：进度插件
class ProgressPlugin {
  apply(compiler) {
    compiler.hooks.compile.tap('ProgressPlugin', () => {
      console.log('[进度] 10% - 开始编译');
    });
    
    compiler.hooks.make.tap('ProgressPlugin', () => {
      console.log('[进度] 50% - 构建模块');
    });
    
    compiler.hooks.emit.tap('ProgressPlugin', () => {
      console.log('[进度] 90% - 输出文件');
    });
  }
}

// 插件3：清理插件
class CleanPlugin {
  apply(compiler) {
    compiler.hooks.beforeCompile.tap('CleanPlugin', () => {
      console.log('[清理] 清理输出目录');
    });
  }
}

// 注册插件
const loggerPlugin = new LoggerPlugin();
const progressPlugin = new ProgressPlugin();
const cleanPlugin = new CleanPlugin();

loggerPlugin.apply(webpack);
progressPlugin.apply(webpack);
cleanPlugin.apply(webpack);

// 执行构建
webpack.run();

// ==================== 总结 ====================
console.log('\n\n===== Tapable 同步钩子总结 =====\n');

const hookTypes = [
  {
    name: 'SyncHook',
    description: '按顺序执行所有监听器',
    useCase: '基本的事件通知'
  },
  {
    name: 'SyncBailHook',
    description: '返回非 undefined 则中断',
    useCase: '验证、检查等需要中断的场景'
  },
  {
    name: 'SyncWaterfallHook',
    description: '传递上一个监听器的返回值',
    useCase: '代码转换、处理流水线'
  },
  {
    name: 'SyncLoopHook',
    description: '循环执行直到返回 undefined',
    useCase: '重试逻辑'
  }
];

console.table(hookTypes);

console.log('\n💡 Webpack 插件的核心：');
console.log('1. Webpack 在关键时刻触发钩子（call）');
console.log('2. 插件通过 tap 注册监听器');
console.log('3. 监听器在钩子触发时执行');
console.log('4. 实现了松耦合的插件架构');
console.log('\n下一步：学习异步钩子！');

