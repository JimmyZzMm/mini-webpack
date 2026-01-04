/**
 * Tapable 异步钩子详解
 * 运行：node async-hook.js
 */

const {
  AsyncSeriesHook,
  AsyncParallelHook,
  AsyncSeriesBailHook,
  AsyncSeriesWaterfallHook
} = require('tapable');

console.log('===== Tapable 异步钩子 =====\n');
console.log('异步钩子用于处理需要异步操作的场景');
console.log('比如：文件读写、网络请求、代码转换等\n');

// ==================== 示例 1：AsyncSeriesHook（串行异步）====================
console.log('===== 示例 1：AsyncSeriesHook（串行执行）=====\n');

class FileProcessor {
  constructor() {
    this.hooks = {
      processFile: new AsyncSeriesHook(['filename'])
    };
  }
  
  async process(filename) {
    console.log(`开始处理文件: ${filename}\n`);
    await this.hooks.processFile.promise(filename);
    console.log('\n文件处理完成！');
  }
}

const processor = new FileProcessor();

// 插件1：读取文件（模拟）
processor.hooks.processFile.tapPromise('ReadPlugin', async (filename) => {
  console.log('[插件1] 读取文件...');
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('[插件1] 读取完成');
});

// 插件2：转换文件
processor.hooks.processFile.tapPromise('TransformPlugin', async (filename) => {
  console.log('[插件2] 转换文件...');
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('[插件2] 转换完成');
});

// 插件3：写入文件
processor.hooks.processFile.tapPromise('WritePlugin', async (filename) => {
  console.log('[插件3] 写入文件...');
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('[插件3] 写入完成');
});

(async () => {
  await processor.process('index.js');
  
  console.log('\n💡 注意：插件按顺序执行，每个等待完成后才执行下一个');
  
  // ==================== 示例 2：AsyncParallelHook（并行异步）====================
  console.log('\n\n===== 示例 2：AsyncParallelHook（并行执行）=====\n');
  
  class BuildTask {
    constructor() {
      this.hooks = {
        build: new AsyncParallelHook(['config'])
      };
    }
    
    async run(config) {
      console.log('开始并行构建...\n');
      const startTime = Date.now();
      await this.hooks.build.promise(config);
      const duration = Date.now() - startTime;
      console.log(`\n构建完成！总耗时: ${duration}ms`);
    }
  }
  
  const buildTask = new BuildTask();
  
  // 任务1：编译 JS
  buildTask.hooks.build.tapPromise('CompileJSPlugin', async (config) => {
    console.log('[任务1] 编译 JavaScript...');
    await new Promise(resolve => setTimeout(resolve, 200));
    console.log('[任务1] JS 编译完成');
  });
  
  // 任务2：编译 CSS
  buildTask.hooks.build.tapPromise('CompileCSSPlugin', async (config) => {
    console.log('[任务2] 编译 CSS...');
    await new Promise(resolve => setTimeout(resolve, 150));
    console.log('[任务2] CSS 编译完成');
  });
  
  // 任务3：优化图片
  buildTask.hooks.build.tapPromise('OptimizeImagesPlugin', async (config) => {
    console.log('[任务3] 优化图片...');
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log('[任务3] 图片优化完成');
  });
  
  await buildTask.run({ mode: 'production' });
  
  console.log('\n💡 注意：所有任务同时开始，等待全部完成');
  console.log('   如果串行执行需要 450ms，并行只需要 200ms！');
  
  // ==================== 示例 3：AsyncSeriesBailHook（可中断的异步）====================
  console.log('\n\n===== 示例 3：AsyncSeriesBailHook（异步可中断）=====\n');
  
  class Downloader {
    constructor() {
      this.hooks = {
        download: new AsyncSeriesBailHook(['url'])
      };
    }
    
    async fetch(url) {
      console.log(`尝试下载: ${url}\n`);
      const result = await this.hooks.download.promise(url);
      
      if (result) {
        console.log(`\n✅ 下载成功！来源: ${result}`);
      } else {
        console.log('\n❌ 所有下载源都失败了');
      }
    }
  }
  
  const downloader = new Downloader();
  
  // 源1：主服务器（模拟失败）
  downloader.hooks.download.tapPromise('PrimaryServer', async (url) => {
    console.log('[源1] 尝试从主服务器下载...');
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log('[源1] 主服务器失败');
    return null; // 返回 null，继续尝试下一个
  });
  
  // 源2：备份服务器（模拟成功）
  downloader.hooks.download.tapPromise('BackupServer', async (url) => {
    console.log('[源2] 尝试从备份服务器下载...');
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log('[源2] 备份服务器成功');
    return '备份服务器'; // 返回非 undefined，中断
  });
  
  // 源3：不会执行
  downloader.hooks.download.tapPromise('MirrorServer', async (url) => {
    console.log('[源3] 尝试从镜像服务器下载...');
    await new Promise(resolve => setTimeout(resolve, 100));
    return '镜像服务器';
  });
  
  await downloader.fetch('https://example.com/file.zip');
  
  console.log('\n💡 找到可用源后立即停止，提高效率');
  
  // ==================== 示例 4：AsyncSeriesWaterfallHook（异步瀑布）====================
  console.log('\n\n===== 示例 4：AsyncSeriesWaterfallHook（异步传递值）=====\n');
  
  class Pipeline {
    constructor() {
      this.hooks = {
        transform: new AsyncSeriesWaterfallHook(['data'])
      };
    }
    
    async execute(data) {
      console.log('原始数据:', data);
      const result = await this.hooks.transform.promise(data);
      console.log('最终结果:', result);
      return result;
    }
  }
  
  const pipeline = new Pipeline();
  
  // 阶段1：数据验证
  pipeline.hooks.transform.tapPromise('ValidatePlugin', async (data) => {
    console.log('\n[阶段1] 验证数据...');
    await new Promise(resolve => setTimeout(resolve, 50));
    return { ...data, validated: true };
  });
  
  // 阶段2：数据增强
  pipeline.hooks.transform.tapPromise('EnhancePlugin', async (data) => {
    console.log('[阶段2] 增强数据...');
    await new Promise(resolve => setTimeout(resolve, 50));
    return { ...data, enhanced: true };
  });
  
  // 阶段3：数据压缩
  pipeline.hooks.transform.tapPromise('CompressPlugin', async (data) => {
    console.log('[阶段3] 压缩数据...');
    await new Promise(resolve => setTimeout(resolve, 50));
    return { ...data, compressed: true };
  });
  
  await pipeline.execute({ name: 'test', value: 100 });
  
  console.log('\n💡 数据像流水一样经过多个阶段处理');
  
  // ==================== 示例 5：三种注册方式对比 ====================
  console.log('\n\n===== 示例 5：异步钩子的三种注册方式 =====\n');
  
  class HookDemo {
    constructor() {
      this.hooks = {
        process: new AsyncSeriesHook(['data'])
      };
    }
    
    async run(data) {
      await this.hooks.process.promise(data);
    }
  }
  
  const demo = new HookDemo();
  
  // 方式1：tapPromise（返回 Promise）
  demo.hooks.process.tapPromise('Method1', async (data) => {
    console.log('方式1: tapPromise - 使用 async/await');
    await new Promise(resolve => setTimeout(resolve, 50));
  });
  
  // 方式2：tapAsync（使用 callback）
  demo.hooks.process.tapAsync('Method2', (data, callback) => {
    console.log('方式2: tapAsync - 使用回调函数');
    setTimeout(() => {
      callback();
    }, 50);
  });
  
  // 方式3：tap（同步方式，不推荐用于异步钩子）
  demo.hooks.process.tap('Method3', (data) => {
    console.log('方式3: tap - 同步执行（在异步钩子中也会被等待）');
  });
  
  await demo.run({ test: true });
  
  console.log('\n💡 推荐使用 tapPromise + async/await，代码更清晰');
  
  // ==================== 示例 6：真实场景 - 模拟 Webpack 编译 ====================
  console.log('\n\n===== 示例 6：模拟 Webpack 异步编译流程 =====\n');
  
  class MiniWebpack {
    constructor() {
      this.hooks = {
        beforeRun: new AsyncSeriesHook(['compiler']),
        run: new AsyncSeriesHook(['compiler']),
        compile: new AsyncSeriesHook(['params']),
        emit: new AsyncSeriesHook(['compilation']),
        afterEmit: new AsyncSeriesHook(['compilation']),
        done: new AsyncSeriesHook(['stats'])
      };
    }
    
    async build() {
      console.log('🚀 启动 Webpack 构建流程...\n');
      const startTime = Date.now();
      
      try {
        await this.hooks.beforeRun.promise(this);
        await this.hooks.run.promise(this);
        
        const params = { entry: './src/index.js' };
        await this.hooks.compile.promise(params);
        
        const compilation = {
          modules: ['module1.js', 'module2.js'],
          assets: { 'bundle.js': '...' }
        };
        
        await this.hooks.emit.promise(compilation);
        await this.hooks.afterEmit.promise(compilation);
        
        const duration = Date.now() - startTime;
        const stats = { 
          errors: [],
          warnings: [],
          time: duration
        };
        
        await this.hooks.done.promise(stats);
        
        console.log(`\n✅ 构建成功！总耗时: ${duration}ms`);
      } catch (error) {
        console.error('\n❌ 构建失败:', error.message);
      }
    }
  }
  
  // 插件：HTML 生成插件
  class HtmlWebpackPlugin {
    apply(compiler) {
      compiler.hooks.emit.tapPromise('HtmlWebpackPlugin', async (compilation) => {
        console.log('[HtmlPlugin] 生成 HTML 文件...');
        await new Promise(resolve => setTimeout(resolve, 100));
        compilation.assets['index.html'] = '<html>...</html>';
        console.log('[HtmlPlugin] HTML 生成完成');
      });
    }
  }
  
  // 插件：压缩插件
  class TerserPlugin {
    apply(compiler) {
      compiler.hooks.emit.tapPromise('TerserPlugin', async (compilation) => {
        console.log('[TerserPlugin] 压缩代码...');
        await new Promise(resolve => setTimeout(resolve, 150));
        console.log('[TerserPlugin] 压缩完成');
      });
    }
  }
  
  // 插件：上传到 CDN
  class UploadPlugin {
    apply(compiler) {
      compiler.hooks.afterEmit.tapPromise('UploadPlugin', async (compilation) => {
        console.log('[UploadPlugin] 上传文件到 CDN...');
        await new Promise(resolve => setTimeout(resolve, 200));
        console.log('[UploadPlugin] 上传完成');
      });
    }
  }
  
  const webpack = new MiniWebpack();
  
  // 注册插件
  new HtmlWebpackPlugin().apply(webpack);
  new TerserPlugin().apply(webpack);
  new UploadPlugin().apply(webpack);
  
  await webpack.build();
  
  // ==================== 总结 ====================
  console.log('\n\n===== 异步钩子总结 =====\n');
  
  const asyncHookTypes = [
    {
      name: 'AsyncSeriesHook',
      execution: '串行',
      features: '按顺序执行，等待每个完成',
      useCase: 'Webpack 的 compile、emit 等阶段'
    },
    {
      name: 'AsyncParallelHook',
      execution: '并行',
      features: '同时执行所有监听器',
      useCase: '文件复制、多任务处理'
    },
    {
      name: 'AsyncSeriesBailHook',
      execution: '串行+中断',
      features: '返回非 undefined 则中断',
      useCase: '多源下载、回退机制'
    },
    {
      name: 'AsyncSeriesWaterfallHook',
      execution: '串行+传值',
      features: '传递上一个的返回值',
      useCase: '数据处理流水线'
    }
  ];
  
  console.table(asyncHookTypes);
  
  console.log('\n💡 选择钩子类型的原则：');
  console.log('1. 需要顺序执行 → AsyncSeriesHook');
  console.log('2. 可以并行执行 → AsyncParallelHook');
  console.log('3. 需要中断机制 → AsyncSeriesBailHook');
  console.log('4. 需要传递数据 → AsyncSeriesWaterfallHook');
  
  console.log('\n下一步：手动实现一个 Hook！');
})();

