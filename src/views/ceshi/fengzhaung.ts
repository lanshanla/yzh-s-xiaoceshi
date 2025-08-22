// src/utils/numberGenerator.ts

import { ref } from "vue";

// 导出 randomNumber，这是共享的状态
export const randomNumber = ref<number | null>(null);
export const inputnumber = ref<number | null>(null);
// 导出 generateRandomNumber 函数，这是修改状态的方法
export const generateRandomNumber = () => {
  // 生成一个 1 到 1000 之间的随机整数
  randomNumber.value = Math.floor(Math.random() * 1000) + 1;
};
export const shurunumber = (num: number) => {
  inputnumber.value = num;
};
