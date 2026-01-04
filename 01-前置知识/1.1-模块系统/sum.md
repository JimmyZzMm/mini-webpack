区别1：浅拷贝（snapshot）和值引用（live binding）
区别2：动态加载、强制同步执行和静态加载（编译时确定）和支持异步加载
由于浏览器和服务端执行环境不同，特点不同。所以cjs和esm的加载方式也不同
区别3：this指向不同
cjs:
在顶层 this 指向 module.exports 或全局对象
esm:
在顶层 this 指向 undefined
区别4：循环依赖处理不同