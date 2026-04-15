// @ts-check

/** @type {import("prettier").Config} */
export default {
  bracketSpacing: true, // 对象前后加空格（如 { foo: bar } 而非 {foo: bar}）
  singleQuote: false, // 强制使用双引号（解决单引号报错）
  arrowParens: "avoid", // 箭头函数参数可省略括号（如 (x) => x 简化为 x => x）
  semi: true, // 语句末尾必须加分号
  tabWidth: 2, // 缩进用2个空格（解决多余空格报错）
  trailingComma: "none", // 对象/数组最后一个元素后加逗号（统一格式）
  printWidth: 120, // 一行最多120个字符（避免换行混乱）
  endOfLine: "crlf" // 换行符用Windows格式（解决 ␍⏎ 错误）
  // .prettierrc 中确保这一行
};
