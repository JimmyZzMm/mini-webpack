/**
 * AST 遍历详解
 * 运行：node ast-traverse.js
 */

const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

console.log('===== AST 遍历的核心概念 =====\n');
console.log('Babel 使用"访问者模式"来遍历 AST');
console.log('我们可以为每种节点类型注册访问函数\n');

// ==================== 示例 1：访问者模式基础 ====================
console.log('===== 示例 1：访问者模式 =====\n');

const code1 = `
  const x = 1;
  function add(a, b) {
    return a + b;
  }
`;

const ast1 = parser.parse(code1);

const visitor1 = {
  // 访问变量声明
  VariableDeclaration(path) {
    console.log('✅ 找到变量声明');
  },
  
  // 访问函数声明
  FunctionDeclaration(path) {
    console.log('✅ 找到函数声明');
  },
  
  // 访问所有标识符
  Identifier(path) {
    console.log(`  → 标识符: ${path.node.name}`);
  }
};

traverse(ast1, visitor1);

// ==================== 示例 2：路径（Path）对象 ====================
console.log('\n\n===== 示例 2：理解 Path 对象 =====\n');

const code2 = `
  const name = "webpack";
`;

const ast2 = parser.parse(code2);

traverse(ast2, {
  VariableDeclaration(path) {
    console.log('Path 对象的关键属性：\n');
    console.log('1. path.node - 当前 AST 节点');
    console.log('   类型:', path.node.type);
    
    console.log('\n2. path.parent - 父节点');
    console.log('   父节点类型:', path.parent.type);
    
    console.log('\n3. path.parentPath - 父路径');
    console.log('   父路径存在:', !!path.parentPath);
    
    console.log('\n4. path.scope - 作用域信息');
    console.log('   作用域中的绑定:', Object.keys(path.scope.bindings));
    
    console.log('\n5. path.context - 遍历上下文');
    console.log('   上下文存在:', !!path.context);
  }
});

// ==================== 示例 3：进入和退出 ====================
console.log('\n\n===== 示例 3：enter 和 exit 钩子 =====\n');

const code3 = `
  function outer() {
    function inner() {
      const x = 1;
    }
  }
`;

const ast3 = parser.parse(code3);

traverse(ast3, {
  FunctionDeclaration: {
    enter(path) {
      console.log(`→ 进入函数: ${path.node.id.name}`);
    },
    exit(path) {
      console.log(`← 退出函数: ${path.node.id.name}`);
    }
  }
});

console.log('\n💡 先深度遍历（enter），再返回（exit）');

// ==================== 示例 4：停止遍历 ====================
console.log('\n\n===== 示例 4：控制遍历流程 =====\n');

const code4 = `
  const a = 1;
  const b = 2;
  const c = 3;
  const d = 4;
`;

const ast4 = parser.parse(code4);
let count = 0;

traverse(ast4, {
  VariableDeclaration(path) {
    count++;
    console.log(`找到第 ${count} 个变量声明`);
    
    if (count === 2) {
      console.log('停止遍历！');
      path.stop(); // 停止遍历
    }
  }
});

// ==================== 示例 5：跳过子节点 ====================
console.log('\n\n===== 示例 5：跳过子节点遍历 =====\n');

const code5 = `
  function skipMe() {
    const x = 1;
    const y = 2;
    const z = 3;
  }
  const outside = 4;
`;

const ast5 = parser.parse(code5);

traverse(ast5, {
  FunctionDeclaration(path) {
    console.log('找到函数，跳过其内部遍历');
    path.skip(); // 跳过子节点
  },
  VariableDeclaration(path) {
    const name = path.node.declarations[0].id.name;
    console.log(`找到变量: ${name}`);
  }
});

console.log('\n💡 注意：函数内部的 x, y, z 没有被遍历到');

// ==================== 示例 6：作用域分析 ====================
console.log('\n\n===== 示例 6：作用域分析（重要！）=====\n');

const code6 = `
  const global = "全局";
  
  function outer(param1) {
    const outerVar = "外层";
    
    function inner(param2) {
      const innerVar = "内层";
      console.log(global, outerVar, innerVar);
    }
  }
`;

const ast6 = parser.parse(code6);

traverse(ast6, {
  FunctionDeclaration(path) {
    const funcName = path.node.id.name;
    console.log(`\n函数: ${funcName}`);
    console.log('作用域中的绑定:');
    
    // 获取当前作用域的所有绑定
    Object.keys(path.scope.bindings).forEach(name => {
      const binding = path.scope.bindings[name];
      console.log(`  - ${name} (类型: ${binding.kind})`);
    });
  }
});

console.log('\n💡 这对于分析变量使用和依赖关系很重要！');

// ==================== 示例 7：查找特定标识符的所有引用 ====================
console.log('\n\n===== 示例 7：追踪标识符引用 =====\n');

const code7 = `
  const myVar = 10;
  console.log(myVar);
  const result = myVar + 5;
  function test() {
    return myVar * 2;
  }
`;

const ast7 = parser.parse(code7);

traverse(ast7, {
  VariableDeclaration(path) {
    const name = path.node.declarations[0].id.name;
    if (name === 'myVar') {
      const binding = path.scope.getBinding(name);
      console.log(`变量 "${name}" 的使用情况：`);
      console.log(`  声明位置: 第 ${binding.path.node.loc.start.line} 行`);
      console.log(`  被引用次数: ${binding.references} 次`);
      console.log(`  是否是常量: ${binding.constant ? '是' : '否'}`);
      
      // 找到所有引用的位置
      console.log('\n  引用位置:');
      binding.referencePaths.forEach((refPath, index) => {
        console.log(`    ${index + 1}. 第 ${refPath.node.loc.start.line} 行`);
      });
    }
  }
});

// ==================== 示例 8：替换节点 ====================
console.log('\n\n===== 示例 8：替换节点 =====\n');

const code8 = `const x = 1 + 2;`;
const ast8 = parser.parse(code8);

console.log('原始 AST（简化）:');
console.log('VariableDeclaration → 1 + 2');

traverse(ast8, {
  BinaryExpression(path) {
    // 计算表达式的值
    if (
      path.node.operator === '+' &&
      path.node.left.type === 'NumericLiteral' &&
      path.node.right.type === 'NumericLiteral'
    ) {
      const result = path.node.left.value + path.node.right.value;
      console.log(`\n找到: ${path.node.left.value} + ${path.node.right.value}`);
      console.log(`计算结果: ${result}`);
      
      // 替换为计算结果
      path.replaceWith({
        type: 'NumericLiteral',
        value: result
      });
      
      console.log('已替换为常量值！');
    }
  }
});

console.log('\n💡 这就是常量折叠优化的原理！');

// ==================== 示例 9：插入节点 ====================
console.log('\n\n===== 示例 9：插入节点 =====\n');

const code9 = `
  function test() {
    return 42;
  }
`;

const ast9 = parser.parse(code9);

traverse(ast9, {
  FunctionDeclaration(path) {
    console.log('在函数前插入 console.log:');
    
    // 在函数前插入语句
    path.insertBefore(
      parser.parse('console.log("函数执行前");').program.body[0]
    );
    
    // 在函数后插入语句
    path.insertAfter(
      parser.parse('console.log("函数执行后");').program.body[0]
    );
  }
});

const generate = require('@babel/generator').default;
const output9 = generate(ast9).code;
console.log('\n转换后的代码:');
console.log(output9);

// ==================== 示例 10：删除节点 ====================
console.log('\n\n===== 示例 10：删除节点 =====\n');

const code10 = `
  const used = 1;
  const unused = 2; // 未使用的变量
  console.log(used);
`;

const ast10 = parser.parse(code10);

traverse(ast10, {
  VariableDeclaration(path) {
    const name = path.node.declarations[0].id.name;
    const binding = path.scope.getBinding(name);
    
    // 如果变量未被引用，删除它
    if (binding.references === 0) {
      console.log(`删除未使用的变量: ${name}`);
      path.remove();
    }
  }
});

const output10 = generate(ast10).code;
console.log('\n清理后的代码:');
console.log(output10);

console.log('\n💡 这就是 Tree Shaking 的基础！');

// ==================== 总结 ====================
console.log('\n\n===== AST 遍历核心方法总结 =====\n');

const methods = [
  { method: 'path.node', description: '获取当前 AST 节点' },
  { method: 'path.parent', description: '获取父节点' },
  { method: 'path.scope', description: '获取作用域信息' },
  { method: 'path.stop()', description: '停止遍历' },
  { method: 'path.skip()', description: '跳过子节点' },
  { method: 'path.replaceWith()', description: '替换当前节点' },
  { method: 'path.insertBefore()', description: '在前面插入节点' },
  { method: 'path.insertAfter()', description: '在后面插入节点' },
  { method: 'path.remove()', description: '删除当前节点' },
  { method: 'path.findParent()', description: '查找父节点' },
  { method: 'path.getSibling()', description: '获取兄弟节点' },
  { method: 'path.get()', description: '获取子路径' }
];

console.table(methods);

console.log('\n💡 掌握这些方法，就能自如地操作 AST 了！');
console.log('   下一步：学习如何用 AST 提取模块依赖');

