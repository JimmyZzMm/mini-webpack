#!/bin/bash

# 测试所有示例是否能正常运行

echo "======================================"
echo "测试 Webpack 学习项目所有示例"
echo "======================================"
echo ""

FAILED=0
PASSED=0

# 测试函数
test_file() {
    local file=$1
    local name=$2
    
    echo "测试: $name"
    if node "$file" > /dev/null 2>&1; then
        echo "✅ 通过"
        ((PASSED++))
    else
        echo "❌ 失败"
        ((FAILED++))
    fi
    echo ""
}

cd "$(dirname "$0")"

echo "第一章：前置知识"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_file "01-前置知识/1.1-模块系统/commonjs-example.js" "CommonJS 示例"
test_file "01-前置知识/1.1-模块系统/esm-example.js" "ESM 示例"
test_file "01-前置知识/1.2-AST基础/ast-basic.js" "AST 基础"
test_file "01-前置知识/1.2-AST基础/ast-traverse.js" "AST 遍历"
test_file "01-前置知识/1.3-Babel解析器/extract-imports.js" "提取依赖"
test_file "01-前置知识/1.4-Tapable事件/sync-hook.js" "同步钩子"
test_file "01-前置知识/1.4-Tapable事件/async-hook.js" "异步钩子"
test_file "01-前置知识/1.4-Tapable事件/implement-hook.js" "实现 Hook"
test_file "01-前置知识/练习项目/dependency-analyzer.js" "综合练习"

echo "======================================"
echo "测试结果"
echo "======================================"
echo ""
echo "✅ 通过: $PASSED"
echo "❌ 失败: $FAILED"
echo ""

if [ $FAILED -eq 0 ]; then
    echo "🎉 所有测试通过！可以开始学习了！"
    exit 0
else
    echo "⚠️  有测试失败，请检查环境配置"
    exit 1
fi

