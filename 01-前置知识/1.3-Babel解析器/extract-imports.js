/**
 * 提取模块依赖 - import 语句
 * 这是 Webpack 最核心的功能之一！
 * 运行：node extract-imports.js
 */

const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const fs = require('fs');
const path = require('path');

console.log('===== 提取模块依赖（ES Modules）=====\n');

// ==================== 示例 1：基本 import 提取 ====================
console.log('===== 示例 1：提取所有 import 语句 =====\n');

const code1 = `
  import React from 'react';
  import { useState, useEffect } from 'react';
  import * as utils from './utils';
  import './styles.css';
  import defaultExport, { namedExport } from './module';
`;

function extractImports(code) {
  const ast = parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx', 'typescript']
  });
  
  const imports = [];
  
  traverse(ast, {
    ImportDeclaration(path) {
      const node = path.node;
      const importInfo = {
        source: node.source.value,
        specifiers: [],
        importType: null
      };
      
      // 分析导入类型
      if (node.specifiers.length === 0) {
        // import './styles.css'
        importInfo.importType = 'side-effect';
      } else {
        node.specifiers.forEach(spec => {
          if (spec.type === 'ImportDefaultSpecifier') {
            // import React from 'react'
            importInfo.specifiers.push({
              type: 'default',
              local: spec.local.name
            });
          } else if (spec.type === 'ImportNamespaceSpecifier') {
            // import * as utils from './utils'
            importInfo.specifiers.push({
              type: 'namespace',
              local: spec.local.name
            });
          } else if (spec.type === 'ImportSpecifier') {
            // import { useState } from 'react'
            importInfo.specifiers.push({
              type: 'named',
              imported: spec.imported.name,
              local: spec.local.name
            });
          }
        });
      }
      
      imports.push(importInfo);
    }
  });
  
  return imports;
}

const imports1 = extractImports(code1);

console.log('找到的 imports：\n');
imports1.forEach((imp, index) => {
  console.log(`${index + 1}. 来源: "${imp.source}"`);
  if (imp.importType === 'side-effect') {
    console.log('   类型: 副作用导入（仅执行，不绑定）');
  } else {
    imp.specifiers.forEach(spec => {
      if (spec.type === 'default') {
        console.log(`   - 默认导入: ${spec.local}`);
      } else if (spec.type === 'namespace') {
        console.log(`   - 命名空间导入: * as ${spec.local}`);
      } else if (spec.type === 'named') {
        const alias = spec.imported !== spec.local ? ` as ${spec.local}` : '';
        console.log(`   - 命名导入: ${spec.imported}${alias}`);
      }
    });
  }
  console.log();
});

// ==================== 示例 2：提取动态 import ====================
console.log('\n===== 示例 2：提取动态 import() =====\n');

const code2 = `
  // 静态 import
  import React from 'react';
  
  // 动态 import
  const loadModule = async () => {
    const module1 = await import('./module1.js');
    const module2 = await import(\`./module2.js\`);
    
    // 条件动态导入
    if (condition) {
      const lazyModule = await import('./lazy.js');
    }
  };
  
  // 魔法注释
  import(/* webpackChunkName: "my-chunk" */ './chunk.js');
`;

function extractAllImports(code) {
  const ast = parser.parse(code, {
    sourceType: 'module',
    plugins: ['dynamicImport']
  });
  
  const staticImports = [];
  const dynamicImports = [];
  
  traverse(ast, {
    // 静态 import
    ImportDeclaration(path) {
      staticImports.push({
        type: 'static',
        source: path.node.source.value
      });
    },
    
    // 动态 import()
    CallExpression(path) {
      if (path.node.callee.type === 'Import') {
        const arg = path.node.arguments[0];
        let source = null;
        let chunkName = null;
        
        // 提取模块路径
        if (arg.type === 'StringLiteral') {
          source = arg.value;
        } else if (arg.type === 'TemplateLiteral') {
          // 模板字符串
          source = '<动态路径>';
        }
        
        // 提取 webpackChunkName 魔法注释
        const leadingComments = path.node.leadingComments || [];
        leadingComments.forEach(comment => {
          const match = comment.value.match(/webpackChunkName:\s*["']([^"']+)["']/);
          if (match) {
            chunkName = match[1];
          }
        });
        
        dynamicImports.push({
          type: 'dynamic',
          source,
          chunkName
        });
      }
    }
  });
  
  return { staticImports, dynamicImports };
}

const allImports = extractAllImports(code2);

console.log('静态导入：');
allImports.staticImports.forEach(imp => {
  console.log(`  - ${imp.source}`);
});

console.log('\n动态导入（会生成单独的 chunk）：');
allImports.dynamicImports.forEach(imp => {
  console.log(`  - ${imp.source}`);
  if (imp.chunkName) {
    console.log(`    chunk 名称: ${imp.chunkName}`);
  }
});

console.log('\n💡 动态 import 会被 Webpack 拆分成单独的文件！');

// ==================== 示例 3：提取 CommonJS require ====================
console.log('\n\n===== 示例 3：提取 CommonJS require =====\n');

const code3 = `
  const fs = require('fs');
  const path = require('path');
  const myModule = require('./my-module');
  
  // 动态 require
  const moduleName = 'lodash';
  const dynamic = require(moduleName);
  
  // 条件 require
  if (process.env.NODE_ENV === 'development') {
    require('./dev-tools');
  }
`;

function extractRequires(code) {
  const ast = parser.parse(code, {
    sourceType: 'script' // CommonJS 使用 script
  });
  
  const requires = [];
  
  traverse(ast, {
    CallExpression(path) {
      const node = path.node;
      
      // 检查是否是 require 调用
      if (
        node.callee.type === 'Identifier' &&
        node.callee.name === 'require' &&
        node.arguments.length > 0
      ) {
        const arg = node.arguments[0];
        
        if (arg.type === 'StringLiteral') {
          // require('module')
          requires.push({
            source: arg.value,
            dynamic: false
          });
        } else {
          // require(variable) - 动态 require
          requires.push({
            source: '<动态>',
            dynamic: true,
            expression: code.slice(arg.start, arg.end)
          });
        }
      }
    }
  });
  
  return requires;
}

const requires = extractRequires(code3);

console.log('找到的 require 调用：\n');
requires.forEach((req, index) => {
  console.log(`${index + 1}. require('${req.source}')`);
  if (req.dynamic) {
    console.log(`   ⚠️  动态 require，表达式: ${req.expression}`);
  }
});

console.log('\n💡 Webpack 需要同时处理 import 和 require！');

// ==================== 示例 4：构建依赖图 ====================
console.log('\n\n===== 示例 4：构建简单的依赖图 =====\n');

// 模拟文件系统
const mockFiles = {
  '/src/index.js': `
    import { add } from './math.js';
    import { format } from './utils.js';
    console.log(add(1, 2));
  `,
  '/src/math.js': `
    import { log } from './utils.js';
    export function add(a, b) {
      log('adding');
      return a + b;
    }
  `,
  '/src/utils.js': `
    export function log(msg) {
      console.log(msg);
    }
    export function format(str) {
      return str.toUpperCase();
    }
  `
};

function buildDependencyGraph(entryFile, files) {
  const graph = {};
  const visited = new Set();
  
  function analyzeFile(filePath) {
    if (visited.has(filePath)) return;
    visited.add(filePath);
    
    const code = files[filePath];
    if (!code) return;
    
    const imports = extractImports(code);
    const dependencies = imports.map(imp => {
      // 解析相对路径
      const dir = path.dirname(filePath);
      return path.resolve(dir, imp.source);
    });
    
    graph[filePath] = {
      dependencies,
      code
    };
    
    // 递归分析依赖
    dependencies.forEach(dep => analyzeFile(dep));
  }
  
  analyzeFile(entryFile);
  return graph;
}

const depGraph = buildDependencyGraph('/src/index.js', mockFiles);

console.log('依赖图：\n');
Object.keys(depGraph).forEach(file => {
  console.log(`📄 ${file}`);
  const deps = depGraph[file].dependencies;
  if (deps.length > 0) {
    deps.forEach(dep => {
      console.log(`  └─ 依赖: ${dep}`);
    });
  } else {
    console.log(`  └─ 无依赖`);
  }
  console.log();
});

console.log('💡 这就是 Webpack 构建依赖图的基本原理！');

// ==================== 示例 5：检测循环依赖 ====================
console.log('\n===== 示例 5：检测循环依赖 =====\n');

const circularFiles = {
  '/a.js': `import { b } from './b.js'; export const a = 1;`,
  '/b.js': `import { c } from './c.js'; export const b = 2;`,
  '/c.js': `import { a } from './a.js'; export const c = 3;`
};

function detectCircularDependencies(entryFile, files) {
  const cycles = [];
  const visiting = new Set();
  const visited = new Set();
  
  function visit(filePath, chain = []) {
    if (visited.has(filePath)) return;
    
    if (visiting.has(filePath)) {
      // 找到循环依赖
      const cycleStart = chain.indexOf(filePath);
      const cycle = [...chain.slice(cycleStart), filePath];
      cycles.push(cycle);
      return;
    }
    
    visiting.add(filePath);
    chain.push(filePath);
    
    const code = files[filePath];
    if (code) {
      const imports = extractImports(code);
      imports.forEach(imp => {
        const dir = path.dirname(filePath);
        const depPath = path.resolve(dir, imp.source);
        visit(depPath, [...chain]);
      });
    }
    
    visiting.delete(filePath);
    visited.add(filePath);
  }
  
  visit(entryFile);
  return cycles;
}

const cycles = detectCircularDependencies('/a.js', circularFiles);

if (cycles.length > 0) {
  console.log('⚠️  检测到循环依赖：\n');
  cycles.forEach((cycle, index) => {
    console.log(`${index + 1}. ${cycle.join(' → ')}`);
  });
} else {
  console.log('✅ 没有循环依赖');
}

// ==================== 总结 ====================
console.log('\n\n===== 总结：依赖分析的核心步骤 =====\n');
console.log('1. 📝 解析源代码为 AST');
console.log('2. 🔍 遍历 AST，提取 import/require');
console.log('3. 🗺️  解析模块路径（相对路径 → 绝对路径）');
console.log('4. 📦 递归分析所有依赖模块');
console.log('5. 🔄 构建完整的依赖图');
console.log('6. ⚠️  检测循环依赖');
console.log('');
console.log('下一步：我们将在第二章实现完整的打包器！');

