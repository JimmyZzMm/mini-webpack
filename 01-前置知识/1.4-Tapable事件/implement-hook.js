/**
 * 手动实现 Tapable Hook
 * 深入理解 Hook 的工作原理
 * 运行：node implement-hook.js
 */

console.log('===== 手动实现 Tapable Hook =====\n');
console.log('通过自己实现 Hook，深入理解 Webpack 插件系统的核心原理\n');

// ==================== 示例 1：实现 SyncHook ====================
console.log('===== 示例 1：实现 SyncHook =====\n');

class MySyncHook {
  constructor(args = []) {
    this.args = args; // 参数名列表
    this.taps = []; // 存储所有监听器
  }
  
  // 注册监听器
  tap(name, fn) {
    this.taps.push({
      type: 'sync',
      name,
      fn
    });
  }
  
  // 触发钩子
  call(...args) {
    // 按顺序执行所有监听器
    this.taps.forEach(tap => {
      tap.fn(...args);
    });
  }
}

// 测试
console.log('测试 MySyncHook：\n');

const myHook = new MySyncHook(['name']);

myHook.tap('Plugin1', (name) => {
  console.log(`Plugin1 执行: ${name}`);
});

myHook.tap('Plugin2', (name) => {
  console.log(`Plugin2 执行: ${name}`);
});

myHook.call('webpack');

console.log('\n✅ SyncHook 实现成功！');

// ==================== 示例 2：实现 SyncBailHook ====================
console.log('\n\n===== 示例 2：实现 SyncBailHook =====\n');

class MySyncBailHook {
  constructor(args = []) {
    this.args = args;
    this.taps = [];
  }
  
  tap(name, fn) {
    this.taps.push({
      type: 'sync',
      name,
      fn
    });
  }
  
  call(...args) {
    // 执行监听器，如果返回非 undefined 则中断
    for (let i = 0; i < this.taps.length; i++) {
      const result = this.taps[i].fn(...args);
      if (result !== undefined) {
        return result; // 中断并返回结果
      }
    }
    return undefined;
  }
}

// 测试
console.log('测试 MySyncBailHook：\n');

const myBailHook = new MySyncBailHook(['value']);

myBailHook.tap('Validator1', (value) => {
  console.log('Validator1 检查...');
  if (value < 0) return 'value must be positive';
  // 返回 undefined，继续
});

myBailHook.tap('Validator2', (value) => {
  console.log('Validator2 检查...');
  if (value > 100) return 'value must be <= 100';
});

myBailHook.tap('Validator3', (value) => {
  console.log('Validator3 不会执行');
});

const result1 = myBailHook.call(50);
console.log('结果:', result1);

console.log('\n测试中断情况：');
const result2 = myBailHook.call(150);
console.log('结果:', result2);

console.log('\n✅ SyncBailHook 实现成功！');

// ==================== 示例 3：实现 SyncWaterfallHook ====================
console.log('\n\n===== 示例 3：实现 SyncWaterfallHook =====\n');

class MySyncWaterfallHook {
  constructor(args = []) {
    this.args = args;
    this.taps = [];
  }
  
  tap(name, fn) {
    this.taps.push({
      type: 'sync',
      name,
      fn
    });
  }
  
  call(...args) {
    // 第一个参数是初始值
    let result = args[0];
    
    // 依次执行，将上一个的返回值传给下一个
    for (let i = 0; i < this.taps.length; i++) {
      const returnValue = this.taps[i].fn(result);
      // 如果返回了值，更新 result
      if (returnValue !== undefined) {
        result = returnValue;
      }
    }
    
    return result;
  }
}

// 测试
console.log('测试 MySyncWaterfallHook：\n');

const myWaterfallHook = new MySyncWaterfallHook(['code']);

myWaterfallHook.tap('AddPrefix', (code) => {
  console.log('添加前缀');
  return `/* prefix */\n${code}`;
});

myWaterfallHook.tap('Transform', (code) => {
  console.log('转换代码');
  return code.toUpperCase();
});

myWaterfallHook.tap('AddSuffix', (code) => {
  console.log('添加后缀');
  return `${code}\n/* suffix */`;
});

const finalCode = myWaterfallHook.call('const x = 1;');
console.log('\n最终结果:\n', finalCode);

console.log('\n✅ SyncWaterfallHook 实现成功！');

// ==================== 示例 4：实现 AsyncSeriesHook ====================
console.log('\n\n===== 示例 4：实现 AsyncSeriesHook =====\n');

class MyAsyncSeriesHook {
  constructor(args = []) {
    this.args = args;
    this.taps = [];
  }
  
  tapPromise(name, fn) {
    this.taps.push({
      type: 'promise',
      name,
      fn
    });
  }
  
  tapAsync(name, fn) {
    this.taps.push({
      type: 'async',
      name,
      fn
    });
  }
  
  tap(name, fn) {
    this.taps.push({
      type: 'sync',
      name,
      fn
    });
  }
  
  async promise(...args) {
    // 串行执行所有监听器
    for (let i = 0; i < this.taps.length; i++) {
      const tap = this.taps[i];
      
      if (tap.type === 'promise') {
        // 等待 Promise 完成
        await tap.fn(...args);
      } else if (tap.type === 'async') {
        // 转换 callback 为 Promise
        await new Promise((resolve, reject) => {
          tap.fn(...args, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      } else {
        // 同步执行
        tap.fn(...args);
      }
    }
  }
}

// 测试
(async () => {
  console.log('测试 MyAsyncSeriesHook：\n');
  
  const myAsyncHook = new MyAsyncSeriesHook(['task']);
  
  myAsyncHook.tapPromise('Task1', async (task) => {
    console.log(`${task} - Task1 开始`);
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log(`${task} - Task1 完成`);
  });
  
  myAsyncHook.tapAsync('Task2', (task, callback) => {
    console.log(`${task} - Task2 开始`);
    setTimeout(() => {
      console.log(`${task} - Task2 完成`);
      callback();
    }, 100);
  });
  
  myAsyncHook.tap('Task3', (task) => {
    console.log(`${task} - Task3 执行`);
  });
  
  await myAsyncHook.promise('异步任务');
  
  console.log('\n✅ AsyncSeriesHook 实现成功！');
  
  // ==================== 示例 5：实现 AsyncParallelHook ====================
  console.log('\n\n===== 示例 5：实现 AsyncParallelHook =====\n');
  
  class MyAsyncParallelHook {
    constructor(args = []) {
      this.args = args;
      this.taps = [];
    }
    
    tapPromise(name, fn) {
      this.taps.push({
        type: 'promise',
        name,
        fn
      });
    }
    
    async promise(...args) {
      // 并行执行所有监听器
      const promises = this.taps.map(tap => {
        if (tap.type === 'promise') {
          return tap.fn(...args);
        }
      });
      
      // 等待所有 Promise 完成
      await Promise.all(promises);
    }
  }
  
  // 测试
  console.log('测试 MyAsyncParallelHook：\n');
  
  const myParallelHook = new MyAsyncParallelHook(['config']);
  
  myParallelHook.tapPromise('ParallelTask1', async (config) => {
    console.log('并行任务1 开始');
    await new Promise(resolve => setTimeout(resolve, 200));
    console.log('并行任务1 完成');
  });
  
  myParallelHook.tapPromise('ParallelTask2', async (config) => {
    console.log('并行任务2 开始');
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log('并行任务2 完成');
  });
  
  myParallelHook.tapPromise('ParallelTask3', async (config) => {
    console.log('并行任务3 开始');
    await new Promise(resolve => setTimeout(resolve, 150));
    console.log('并行任务3 完成');
  });
  
  const startTime = Date.now();
  await myParallelHook.promise({ mode: 'production' });
  const duration = Date.now() - startTime;
  
  console.log(`\n总耗时: ${duration}ms`);
  console.log('✅ AsyncParallelHook 实现成功！');
  
  // ==================== 示例 6：实现完整的 Hook 类 ====================
  console.log('\n\n===== 示例 6：实现完整的 Hook 基类 =====\n');
  
  class Hook {
    constructor(args = []) {
      this.args = args;
      this.taps = [];
      this._call = null; // 编译后的 call 函数
    }
    
    tap(options, fn) {
      if (typeof options === 'string') {
        options = { name: options };
      }
      
      this.taps.push({
        type: 'sync',
        ...options,
        fn
      });
    }
    
    tapAsync(options, fn) {
      if (typeof options === 'string') {
        options = { name: options };
      }
      
      this.taps.push({
        type: 'async',
        ...options,
        fn
      });
    }
    
    tapPromise(options, fn) {
      if (typeof options === 'string') {
        options = { name: options };
      }
      
      this.taps.push({
        type: 'promise',
        ...options,
        fn
      });
    }
    
    // 编译钩子（优化性能）
    compile() {
      throw new Error('Abstract method');
    }
    
    _createCall() {
      return this.compile();
    }
    
    call(...args) {
      // 懒编译：第一次调用时编译
      if (!this._call) {
        this._call = this._createCall();
      }
      return this._call(...args);
    }
  }
  
  // 继承并实现具体的 Hook
  class MyOptimizedSyncHook extends Hook {
    compile() {
      // 动态生成优化的执行代码
      const { taps } = this;
      
      // 简化版：直接返回执行函数
      return function(...args) {
        for (let i = 0; i < taps.length; i++) {
          taps[i].fn(...args);
        }
      };
    }
  }
  
  console.log('测试优化版 Hook：\n');
  
  const optimizedHook = new MyOptimizedSyncHook(['value']);
  
  optimizedHook.tap('Plugin1', (value) => {
    console.log(`Plugin1: ${value}`);
  });
  
  optimizedHook.tap('Plugin2', (value) => {
    console.log(`Plugin2: ${value * 2}`);
  });
  
  optimizedHook.call(10);
  
  console.log('\n✅ 优化版 Hook 实现成功！');
  
  // ==================== 总结 ====================
  console.log('\n\n===== Hook 实现原理总结 =====\n');
  
  console.log('核心概念：');
  console.log('1. taps 数组 - 存储所有注册的监听器');
  console.log('2. tap/tapAsync/tapPromise - 注册不同类型的监听器');
  console.log('3. call/promise - 触发钩子执行');
  console.log('4. 不同 Hook 类型 - 不同的执行逻辑');
  console.log('');
  
  console.log('实现要点：');
  console.log('• SyncHook: 顺序同步执行');
  console.log('• SyncBailHook: 检查返回值，非 undefined 则中断');
  console.log('• SyncWaterfallHook: 传递返回值给下一个');
  console.log('• AsyncSeriesHook: 串行等待 Promise');
  console.log('• AsyncParallelHook: 并行执行 Promise.all');
  console.log('');
  
  console.log('Tapable 的优化：');
  console.log('• 动态代码生成 - 根据注册的监听器生成最优执行代码');
  console.log('• 懒编译 - 第一次调用时才编译');
  console.log('• 拦截器 - 支持全局监听和拦截');
  console.log('');
  
  console.log('💡 理解了 Hook 的实现，就理解了 Webpack 插件系统的核心！');
  console.log('\n🎉 第一章学习完成！准备进入第二章实现 Mini Webpack！');
})();

