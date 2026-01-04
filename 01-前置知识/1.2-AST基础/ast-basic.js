/**
 * AST（抽象语法树）基础示例
 * 运行：node ast-basic.js
 */

const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generate = require('@babel/generator').default;

console.log('===== 什么是 AST？ =====\n');
console.log('AST（Abstract Syntax Tree）抽象语法树是源代码的树形表示');
console.log('编译器会将代码解析成 AST，然后进行分析和转换');
console.log('Webpack 也是通过 AST 来分析模块依赖关系的！\n');

// ==================== 示例 1：简单代码的 AST ====================
console.log('===== 示例 1：将代码解析成 AST =====\n');

const code1 = 'const name = "webpack";';
const ast1 = parser.parse(code1);

console.log('源代码：', code1);
console.log('\nAST 结构（简化版）：');
console.log(JSON.stringify(ast1, null, 2).slice(0, 500) + '...');

// ==================== 示例 2：理解 AST 节点类型 ====================
console.log('\n\n===== 示例 2：不同代码的 AST 节点类型 =====\n');

const examples = [
  { code: 'const x = 1;', type: 'VariableDeclaration' },
  { code: 'function add() {}', type: 'FunctionDeclaration' },
  { code: 'import x from "y";', type: 'ImportDeclaration' },
  { code: 'export default x;', type: 'ExportDefaultDeclaration' },
  { code: 'x + y', type: 'BinaryExpression' },
  { code: 'if (true) {}', type: 'IfStatement' }
];

examples.forEach(({ code, type }) => {
  const ast = parser.parse(code, { sourceType: 'module' });
  const actualType = ast.program.body[0].type;
  console.log(`代码：${code.padEnd(25)} → 节点类型：${actualType}`);
});

// ==================== 示例 3：遍历 AST ====================
console.log('\n\n===== 示例 3：遍历 AST 节点 =====\n');

const code3 = `
  const name = "webpack";
  const version = 5;
  function build() {
    console.log(name + version);
  }
`;

const ast3 = parser.parse(code3);

console.log('源代码：', code3);
console.log('\n遍历所有节点：\n');

let nodeCount = 0;
traverse(ast3, {
  enter(path) {
    nodeCount++;
    const node = path.node;
    console.log(`${nodeCount}. 节点类型: ${node.type}`);
    
    // 显示一些关键信息
    if (node.type === 'Identifier') {
      console.log(`   → 标识符名称: ${node.name}`);
    } else if (node.type === 'StringLiteral') {
      console.log(`   → 字符串值: "${node.value}"`);
    } else if (node.type === 'NumericLiteral') {
      console.log(`   → 数字值: ${node.value}`);
    }
  }
});

console.log(`\n总共遍历了 ${nodeCount} 个节点`);

// ==================== 示例 4：查找特定类型的节点 ====================
console.log('\n\n===== 示例 4：查找特定节点 =====\n');

const code4 = `
  const a = 1;
  const b = 2;
  let c = 3;
  var d = 4;
`;

const ast4 = parser.parse(code4);
const variables = [];

traverse(ast4, {
  VariableDeclaration(path) {
    const node = path.node;
    const kind = node.kind; // const, let, var
    const name = node.declarations[0].id.name;
    const value = node.declarations[0].init.value;
    
    variables.push({ kind, name, value });
  }
});

console.log('找到的变量声明：\n');
console.table(variables);

// ==================== 示例 5：提取 import 语句 ====================
console.log('\n===== 示例 5：提取 import 语句（重要！）=====\n');

const code5 = `
  import React from 'react';
  import { useState, useEffect } from 'react';
  import * as utils from './utils';
  import './styles.css';
`;

const ast5 = parser.parse(code5, { sourceType: 'module' });
const imports = [];

traverse(ast5, {
  ImportDeclaration(path) {
    const node = path.node;
    const source = node.source.value; // 导入的模块路径
    
    // 导入的标识符
    const specifiers = node.specifiers.map(spec => {
      if (spec.type === 'ImportDefaultSpecifier') {
        return { type: 'default', name: spec.local.name };
      } else if (spec.type === 'ImportNamespaceSpecifier') {
        return { type: 'namespace', name: spec.local.name };
      } else if (spec.type === 'ImportSpecifier') {
        return { 
          type: 'named', 
          imported: spec.imported.name,
          local: spec.local.name 
        };
      }
    });
    
    imports.push({ source, specifiers });
  }
});

console.log('找到的 import 语句：\n');
imports.forEach((imp, index) => {
  console.log(`${index + 1}. 导入来源: "${imp.source}"`);
  if (imp.specifiers.length > 0) {
    imp.specifiers.forEach(spec => {
      if (spec.type === 'default') {
        console.log(`   - 默认导入: ${spec.name}`);
      } else if (spec.type === 'namespace') {
        console.log(`   - 命名空间导入: ${spec.name}`);
      } else if (spec.type === 'named') {
        console.log(`   - 命名导入: ${spec.imported} as ${spec.local}`);
      }
    });
  } else {
    console.log('   - 副作用导入（无绑定）');
  }
});

console.log('\n💡 这就是 Webpack 如何找到模块依赖的！');

// ==================== 示例 6：提取 require 语句 ====================
console.log('\n\n===== 示例 6：提取 require 语句 =====\n');

const code6 = `
  const fs = require('fs');
  const path = require('path');
  const myModule = require('./my-module');
`;

const ast6 = parser.parse(code6);
const requires = [];

traverse(ast6, {
  CallExpression(path) {
    const node = path.node;
    // 检查是否是 require 调用
    if (
      node.callee.type === 'Identifier' &&
      node.callee.name === 'require' &&
      node.arguments.length === 1 &&
      node.arguments[0].type === 'StringLiteral'
    ) {
      const modulePath = node.arguments[0].value;
      requires.push(modulePath);
    }
  }
});

console.log('找到的 require 调用：');
requires.forEach((req, index) => {
  console.log(`${index + 1}. require('${req}')`);
});

// ==================== 示例 7：修改 AST 并生成新代码 ====================
console.log('\n\n===== 示例 7：修改 AST 并生成代码 =====\n');

const code7 = `
  const oldName = "webpack";
  console.log(oldName);
`;

const ast7 = parser.parse(code7);

console.log('原始代码：', code7);

// 将所有 oldName 改为 newName
traverse(ast7, {
  Identifier(path) {
    if (path.node.name === 'oldName') {
      path.node.name = 'newName';
    }
  }
});

// 生成新代码
const output7 = generate(ast7, {}, code7);
console.log('修改后的代码：', output7.code);

console.log('\n💡 Webpack 就是这样转换代码的！');

// ==================== 示例 8：分析函数调用 ====================
console.log('\n\n===== 示例 8：分析函数调用 =====\n');

const code8 = `
  console.log("hello");
  Math.random();
  myFunction(1, 2, 3);
  import('./dynamic-module.js');
`;

const ast8 = parser.parse(code8, { sourceType: 'module' });
const calls = [];

traverse(ast8, {
  CallExpression(path) {
    const node = path.node;
    let calleeName = '';
    
    if (node.callee.type === 'MemberExpression') {
      // console.log, Math.random
      const object = node.callee.object.name;
      const property = node.callee.property.name;
      calleeName = `${object}.${property}`;
    } else if (node.callee.type === 'Identifier') {
      // myFunction
      calleeName = node.callee.name;
    } else if (node.callee.type === 'Import') {
      // import()
      calleeName = 'import (动态导入)';
    }
    
    calls.push({
      function: calleeName,
      arguments: node.arguments.length
    });
  }
});

console.log('找到的函数调用：\n');
console.table(calls);

console.log('\n💡 检测到 import() 动态导入，Webpack 会为它创建单独的 chunk！');

// ==================== 总结 ====================
console.log('\n===== AST 在 Webpack 中的应用 =====\n');
console.log('1. 📝 解析模块代码为 AST');
console.log('2. 🔍 遍历 AST 查找依赖（import/require）');
console.log('3. 🔄 转换 AST（如 ES6 → ES5）');
console.log('4. 📦 生成最终代码');
console.log('');
console.log('我们接下来会实现这个完整流程！');

