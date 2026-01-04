/**
 * 综合练习：依赖分析器
 * 整合本章所学的所有知识
 * 运行：node dependency-analyzer.js
 */

const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const path = require('path');
const { SyncHook, AsyncSeriesHook } = require('tapable');

console.log('===== 综合练习：模块依赖分析器 =====\n');
console.log('这个项目整合了：');
console.log('1. 模块系统知识（CommonJS + ESM）');
console.log('2. AST 解析和遍历');
console.log('3. Babel 解析器使用');
console.log('4. Tapable 事件系统');
console.log('5. 依赖图构建');
console.log('');

// ==================== 核心类：依赖分析器 ====================

class DependencyAnalyzer {
  constructor(options = {}) {
    this.options = options;
    this.modules = new Map(); // 模块缓存
    this.dependencyGraph = {}; // 依赖图
    
    // 创建钩子
    this.hooks = {
      beforeAnalyze: new SyncHook(['entry']),
      analyzeModule: new SyncHook(['modulePath']),
      parseDependency: new SyncHook(['dependency']),
      afterAnalyze: new SyncHook(['graph']),
      error: new SyncHook(['error'])
    };
  }
  
  /**
   * 分析模块依赖
   */
  analyze(entryPath, mockFiles = {}) {
    console.log(`\n🔍 开始分析入口: ${entryPath}\n`);
    
    this.hooks.beforeAnalyze.call(entryPath);
    this.mockFiles = mockFiles;
    
    try {
      // 递归分析所有模块
      this._analyzeModule(entryPath);
      
      this.hooks.afterAnalyze.call(this.dependencyGraph);
      
      console.log('\n✅ 分析完成！\n');
      return this.dependencyGraph;
    } catch (error) {
      this.hooks.error.call(error);
      throw error;
    }
  }
  
  /**
   * 分析单个模块
   */
  _analyzeModule(modulePath) {
    // 已经分析过，跳过
    if (this.modules.has(modulePath)) {
      return this.modules.get(modulePath);
    }
    
    this.hooks.analyzeModule.call(modulePath);
    
    // 读取文件内容
    const code = this._readFile(modulePath);
    if (!code) {
      console.warn(`⚠️  无法读取文件: ${modulePath}`);
      return null;
    }
    
    // 解析代码
    const ast = this._parseCode(code, modulePath);
    
    // 如果无法解析（如 CSS 文件），创建空依赖
    if (!ast) {
      const moduleInfo = {
        path: modulePath,
        code,
        dependencies: [],
        imports: [],
        requires: [],
        dynamicImports: []
      };
      this.modules.set(modulePath, moduleInfo);
      this.dependencyGraph[modulePath] = moduleInfo;
      return moduleInfo;
    }
    
    // 提取依赖
    const dependencies = this._extractDependencies(ast, modulePath);
    
    // 创建模块信息
    const moduleInfo = {
      path: modulePath,
      code,
      dependencies,
      imports: dependencies.filter(d => d.type === 'import'),
      requires: dependencies.filter(d => d.type === 'require'),
      dynamicImports: dependencies.filter(d => d.type === 'dynamic-import')
    };
    
    // 缓存模块
    this.modules.set(modulePath, moduleInfo);
    this.dependencyGraph[modulePath] = moduleInfo;
    
    // 递归分析依赖
    dependencies.forEach(dep => {
      this.hooks.parseDependency.call(dep);
      const depPath = this._resolveModule(modulePath, dep.source);
      if (depPath) {
        this._analyzeModule(depPath);
      }
    });
    
    return moduleInfo;
  }
  
  /**
   * 读取文件（模拟）
   */
  _readFile(filePath) {
    return this.mockFiles[filePath] || null;
  }
  
  /**
   * 解析代码为 AST
   */
  _parseCode(code, filePath) {
    // 非 JS 文件跳过解析（CSS、图片等资源文件）
    const ext = path.extname(filePath);
    if (!['.js', '.jsx', '.ts', '.tsx', '.mjs'].includes(ext)) {
      console.log(`  ℹ️  跳过非 JS 文件: ${filePath}`);
      return null;
    }
    
    try {
      return parser.parse(code, {
        sourceType: 'unambiguous', // 自动检测 module/script
        plugins: [
          'jsx',
          'typescript',
          'dynamicImport'
        ]
      });
    } catch (error) {
      console.error(`❌ 解析失败 ${filePath}:`, error.message);
      throw error;
    }
  }
  
  /**
   * 提取依赖
   */
  _extractDependencies(ast, filePath) {
    const dependencies = [];
    
    traverse(ast, {
      // ES Modules import
      ImportDeclaration(path) {
        dependencies.push({
          type: 'import',
          source: path.node.source.value,
          specifiers: path.node.specifiers.map(spec => ({
            type: spec.type,
            local: spec.local.name,
            imported: spec.imported?.name
          }))
        });
      },
      
      // CommonJS require
      CallExpression(path) {
        const { node } = path;
        
        // require()
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'require' &&
          node.arguments[0]?.type === 'StringLiteral'
        ) {
          dependencies.push({
            type: 'require',
            source: node.arguments[0].value
          });
        }
        
        // import()
        if (node.callee.type === 'Import') {
          const arg = node.arguments[0];
          if (arg.type === 'StringLiteral') {
            dependencies.push({
              type: 'dynamic-import',
              source: arg.value
            });
          }
        }
      }
    });
    
    return dependencies;
  }
  
  /**
   * 解析模块路径
   */
  _resolveModule(fromPath, request) {
    if (request.startsWith('.')) {
      // 相对路径
      const dir = path.dirname(fromPath);
      return path.resolve(dir, request);
    } else {
      // node_modules 或内置模块
      // 简化处理：假设在 /node_modules 下
      return `/node_modules/${request}`;
    }
  }
  
  /**
   * 检测循环依赖
   */
  detectCircularDependencies() {
    const cycles = [];
    const visiting = new Set();
    const visited = new Set();
    
    const visit = (modulePath, chain = []) => {
      if (visited.has(modulePath)) return;
      
      if (visiting.has(modulePath)) {
        const cycleStart = chain.indexOf(modulePath);
        if (cycleStart !== -1) {
          const cycle = chain.slice(cycleStart);
          cycles.push([...cycle, modulePath]);
        }
        return;
      }
      
      visiting.add(modulePath);
      
      const moduleInfo = this.modules.get(modulePath);
      if (moduleInfo) {
        moduleInfo.dependencies.forEach(dep => {
          const depPath = this._resolveModule(modulePath, dep.source);
          if (this.modules.has(depPath)) {
            visit(depPath, [...chain, modulePath]);
          }
        });
      }
      
      visiting.delete(modulePath);
      visited.add(modulePath);
    };
    
    // 从每个模块开始检测
    this.modules.forEach((_, modulePath) => {
      visit(modulePath);
    });
    
    return cycles;
  }
  
  /**
   * 生成依赖树（可视化）
   */
  printDependencyTree(modulePath = null, indent = 0) {
    const modules = modulePath 
      ? [modulePath]
      : Array.from(this.modules.keys());
    
    modules.forEach(path => {
      const moduleInfo = this.modules.get(path);
      if (!moduleInfo) return;
      
      const prefix = '  '.repeat(indent);
      console.log(`${prefix}📄 ${path}`);
      
      if (moduleInfo.dependencies.length > 0) {
        moduleInfo.dependencies.forEach(dep => {
          const depPath = this._resolveModule(path, dep.source);
          const typeIcon = dep.type === 'dynamic-import' ? '⚡' : '└─';
          console.log(`${prefix}  ${typeIcon} ${dep.source} (${dep.type})`);
        });
      }
    });
  }
  
  /**
   * 生成统计信息
   */
  getStats() {
    const stats = {
      totalModules: this.modules.size,
      totalDependencies: 0,
      imports: 0,
      requires: 0,
      dynamicImports: 0,
      moduleTypes: {
        esm: 0,
        cjs: 0,
        mixed: 0
      }
    };
    
    this.modules.forEach(moduleInfo => {
      stats.totalDependencies += moduleInfo.dependencies.length;
      stats.imports += moduleInfo.imports.length;
      stats.requires += moduleInfo.requires.length;
      stats.dynamicImports += moduleInfo.dynamicImports.length;
      
      // 判断模块类型
      if (moduleInfo.imports.length > 0 && moduleInfo.requires.length > 0) {
        stats.moduleTypes.mixed++;
      } else if (moduleInfo.imports.length > 0) {
        stats.moduleTypes.esm++;
      } else if (moduleInfo.requires.length > 0) {
        stats.moduleTypes.cjs++;
      }
    });
    
    return stats;
  }
}

// ==================== 插件系统示例 ====================

// 插件1：日志插件
class LoggerPlugin {
  apply(analyzer) {
    analyzer.hooks.beforeAnalyze.tap('LoggerPlugin', (entry) => {
      console.log(`[日志] 开始分析: ${entry}`);
    });
    
    analyzer.hooks.analyzeModule.tap('LoggerPlugin', (modulePath) => {
      console.log(`[日志] 分析模块: ${modulePath}`);
    });
    
    analyzer.hooks.afterAnalyze.tap('LoggerPlugin', (graph) => {
      const moduleCount = Object.keys(graph).length;
      console.log(`[日志] 分析完成，共 ${moduleCount} 个模块`);
    });
  }
}

// 插件2：依赖统计插件
class StatsPlugin {
  apply(analyzer) {
    analyzer.hooks.afterAnalyze.tap('StatsPlugin', (graph) => {
      console.log('\n[统计] 依赖统计：');
      const stats = analyzer.getStats();
      console.table(stats);
    });
  }
}

// 插件3：循环依赖检测插件
class CircularDependencyPlugin {
  apply(analyzer) {
    analyzer.hooks.afterAnalyze.tap('CircularDependencyPlugin', () => {
      const cycles = analyzer.detectCircularDependencies();
      
      if (cycles.length > 0) {
        console.log('\n[警告] 检测到循环依赖：');
        cycles.forEach((cycle, index) => {
          console.log(`  ${index + 1}. ${cycle.join(' → ')}`);
        });
      } else {
        console.log('\n[检查] ✅ 没有循环依赖');
      }
    });
  }
}

// ==================== 测试用例 ====================

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('测试场景 1：简单的依赖关系\n');

// 模拟文件系统
const mockFiles1 = {
  '/src/index.js': `
    import React from 'react';
    import { add } from './math.js';
    import './styles.css';
    
    const result = add(1, 2);
    console.log(result);
  `,
  
  '/src/math.js': `
    export function add(a, b) {
      return a + b;
    }
    
    export function subtract(a, b) {
      return a - b;
    }
  `,
  
  '/src/styles.css': `
    body { margin: 0; }
  `,
  
  '/node_modules/react': `
    export default { createElement: () => {} };
  `
};

const analyzer1 = new DependencyAnalyzer();

// 注册插件
new LoggerPlugin().apply(analyzer1);
new StatsPlugin().apply(analyzer1);
new CircularDependencyPlugin().apply(analyzer1);

// 分析依赖
analyzer1.analyze('/src/index.js', mockFiles1);

console.log('\n依赖树：\n');
analyzer1.printDependencyTree();

// ==================== 测试用例 2：循环依赖 ====================

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('测试场景 2：循环依赖检测\n');

const mockFiles2 = {
  '/src/a.js': `
    import { b } from './b.js';
    export const a = 1;
  `,
  
  '/src/b.js': `
    import { c } from './c.js';
    export const b = 2;
  `,
  
  '/src/c.js': `
    import { a } from './a.js';
    export const c = 3;
  `
};

const analyzer2 = new DependencyAnalyzer();
new CircularDependencyPlugin().apply(analyzer2);

analyzer2.analyze('/src/a.js', mockFiles2);

// ==================== 测试用例 3：混合模块系统 ====================

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('测试场景 3：混合 ESM 和 CommonJS\n');

const mockFiles3 = {
  '/src/index.js': `
    import { esm } from './esm.js';
    const cjs = require('./cjs.js');
    
    // 动态导入
    import('./lazy.js').then(module => {
      console.log(module.default);
    });
  `,
  
  '/src/esm.js': `
    export const esm = 'ES Module';
  `,
  
  '/src/cjs.js': `
    module.exports = { cjs: 'CommonJS' };
  `,
  
  '/src/lazy.js': `
    export default 'Lazy loaded';
  `
};

const analyzer3 = new DependencyAnalyzer();
new LoggerPlugin().apply(analyzer3);
new StatsPlugin().apply(analyzer3);

analyzer3.analyze('/src/index.js', mockFiles3);

console.log('\n依赖详情：\n');
analyzer3.modules.forEach((moduleInfo, path) => {
  console.log(`\n📄 ${path}`);
  console.log(`  - ESM imports: ${moduleInfo.imports.length}`);
  console.log(`  - CommonJS requires: ${moduleInfo.requires.length}`);
  console.log(`  - 动态 imports: ${moduleInfo.dynamicImports.length}`);
});

// ==================== 总结 ====================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('\n🎉 综合练习完成！\n');
console.log('你已经掌握了：');
console.log('✅ 使用 Babel 解析代码为 AST');
console.log('✅ 遍历 AST 提取 import/require');
console.log('✅ 解析和处理模块路径');
console.log('✅ 构建依赖图');
console.log('✅ 使用 Tapable 实现插件系统');
console.log('✅ 检测循环依赖');
console.log('✅ 生成统计信息');
console.log('');
console.log('这些技能是实现 Webpack 的基础！');
console.log('');
console.log('🚀 下一步：第二章 - 实现 Mini Webpack Bundler！');

