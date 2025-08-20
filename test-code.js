// 这是一个测试文件，用于验证Code to Image插件功能
function fibonacci(n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

// 使用示例
const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const fibResults = numbers.map(num => ({
    input: num,
    fibonacci: fibonacci(num)
}));

console.log('斐波那契数列结果:', fibResults);

// ES6+ 特性示例
const asyncFunction = async () => {
    try {
        const response = await fetch('https://api.example.com/data');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('获取数据失败:', error);
        throw error;
    }
};

// 类定义
class CodeImageGenerator {
    constructor(options = {}) {
        this.theme = options.theme || 'default';
        this.fontSize = options.fontSize || 18;
        this.showLineNumbers = options.showLineNumbers !== false;
    }

    generateImage(code, language) {
        return new Promise((resolve, reject) => {
            // 模拟图片生成过程
            setTimeout(() => {
                if (code && language) {
                    resolve(`Generated image for ${language} code`);
                } else {
                    reject(new Error('Invalid parameters'));
                }
            }, 1000);
        });
    }
}

export { asyncFunction, CodeImageGenerator, fibonacci };
