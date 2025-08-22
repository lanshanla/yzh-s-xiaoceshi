<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { inputnumber, randomNumber } from "@/views/ceshi/fengzhaung";

// 导入 ECharts 核心库
import * as echarts from "echarts/core";

// 导入图表类型，如折线图、柱状图等
import { LineChart } from "echarts/charts";

// 导入组件，如工具箱、图例、提示框等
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

const chartRef = ref(null);
let myChart = null;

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
</script>
<template>
  <div>
    <h1>第二个页面</h1>
    <h2 v-if="randomNumber !== null">
      从另一个页面获取的数字是: <strong>{{ randomNumber }}</strong>
    </h2>
    <p v-else>你掉进陷阱了</p>
    <h2 v-if="inputnumber !== null">
      你自己输入的数字是: <strong>{{ inputnumber }}</strong>
    </h2>
    <p v-else>你没有输入数字</p>

    <hr class="my-5" />
    <div ref="chartRef" style="width: 600px; height: 400px">hi</div>
  </div>
</template>
