<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
// 从你创建的共享模块文件中导入
import {
  inputnumber,
  randomNumber,
  generateRandomNumber,
  shurunumber
} from "@/views/ceshi/fengzhaung";

// 导入 ECharts 核心库
import * as echarts from "echarts/core";

// 导入图表类型，如折线图
import { LineChart } from "echarts/charts";

// 导入组件，如网格、提示框、图例、标题等
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from "echarts/components";

// 导入渲染器
import { CanvasRenderer } from "echarts/renderers";

// 注册必须的组件
echarts.use([
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer
]);

const chartRef = ref(null); // 用于引用图表容器
let myChart = null; // 存储 ECharts 实例

const initChart = () => {
  if (chartRef.value) {
    myChart = echarts.init(chartRef.value);
    myChart.setOption({
      title: {
        text: "共享数字折线图"
      },
      tooltip: {
        trigger: "axis"
      },
      legend: {
        data: ["随机数", "输入数字"]
      },
      xAxis: {
        type: "category",
        data: ["第一个数字", "第二个数字"]
      },
      yAxis: {
        type: "value"
      },
      series: [
        {
          name: "数字",
          type: "line",
          data: [randomNumber.value, inputnumber.value]
        }
      ]
    });
  }
};

watch(
  [randomNumber, inputnumber],
  () => {
    if (myChart) {
      myChart.setOption({
        series: [
          {
            data: [randomNumber.value, inputnumber.value]
          }
        ]
      });
    }
  },
  { immediate: true }
);

onMounted(() => {
  initChart();
});

const myNumber = ref<number | null>(null);

const handleInputNumber = () => {
  if (myNumber.value !== null) {
    shurunumber(myNumber.value);
  }
};
</script>

<template>
  <div>
    <h1>第一个页面（生成/输入数字）</h1>
    <h2 v-if="randomNumber !== null">当前共享的随机数是: {{ randomNumber }}</h2>
    <h2 v-if="inputnumber !== null">当前共享的输入数字是: {{ inputnumber }}</h2>

    <button @click="generateRandomNumber">生成新随机数</button>

    <hr class="my-5" />

    <input
      v-model.number="myNumber"
      type="number"
      placeholder="请输入一个数字"
    />
    <button @click="handleInputNumber">使用输入的数字</button>

    <hr class="my-5" />

    <div ref="chartRef" style="width: 600px; height: 400px">hi</div>
  </div>
</template>
