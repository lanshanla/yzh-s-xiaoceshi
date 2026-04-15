<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as echarts from "echarts/core";
import type { EChartsType } from "echarts/core";
import { LineChart, ScatterChart } from "echarts/charts";
import { GridComponent, LegendComponent, TitleComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { Point3D, RobotPose } from "@/utils/deltaRobot";

echarts.use([
  LineChart,
  ScatterChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  CanvasRenderer
]);

const props = defineProps<{
  pose: RobotPose | null;
  title: string;
}>();

const chartRef = ref<HTMLElement | null>(null);
let chart: EChartsType | null = null;

function closeShape(points: Point3D[]) {
  if (points.length === 0) return [];
  return [...points, points[0]];
}

function toXY(points: Point3D[]) {
  return points.map(point => [point[0], point[1]]);
}

function toXZ(points: Point3D[]) {
  return points.map(point => [point[0], point[2]]);
}

const chartOption = computed(() => {
  if (!props.pose) {
    return {
      title: {
        text: props.title,
        left: "center"
      }
    };
  }

  const { basePoints, elbowPoints, platformPoints, centerPoint, targetPoint } = props.pose;
  const baseClosed = closeShape(basePoints);
  const platformClosed = closeShape(platformPoints);

  const xySeries = [
    {
      name: "静平台",
      type: "line",
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: toXY(baseClosed),
      smooth: false
    },
    {
      name: "动平台",
      type: "line",
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: toXY(platformClosed),
      smooth: false
    },
    ...basePoints.map((basePoint, index) => ({
      name: index === 0 ? "主动臂" : "",
      type: "line",
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: toXY([basePoint, elbowPoints[index]])
    })),
    ...elbowPoints.map((elbowPoint, index) => ({
      name: index === 0 ? "从动臂" : "",
      type: "line",
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: toXY([elbowPoint, platformPoints[index]]),
      lineStyle: {
        type: "dashed"
      }
    })),
    {
      name: "末端中心",
      type: "scatter",
      xAxisIndex: 0,
      yAxisIndex: 0,
      symbolSize: 12,
      data: [[centerPoint[0], centerPoint[1]]]
    }
  ];

  if (targetPoint) {
    xySeries.push({
      name: "目标点",
      type: "scatter",
      xAxisIndex: 0,
      yAxisIndex: 0,
      symbolSize: 14,
      data: [[targetPoint[0], targetPoint[1]]]
    });
  }

  const xzSeries = [
    {
      name: "静平台侧视",
      type: "line",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: toXZ(baseClosed)
    },
    {
      name: "动平台侧视",
      type: "line",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: toXZ(platformClosed)
    },
    ...basePoints.map((basePoint, index) => ({
      name: "",
      type: "line",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: toXZ([basePoint, elbowPoints[index]])
    })),
    ...elbowPoints.map((elbowPoint, index) => ({
      name: "",
      type: "line",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: toXZ([elbowPoint, platformPoints[index]]),
      lineStyle: {
        type: "dashed"
      }
    })),
    {
      name: "末端中心侧视",
      type: "scatter",
      xAxisIndex: 1,
      yAxisIndex: 1,
      symbolSize: 12,
      data: [[centerPoint[0], centerPoint[2]]]
    }
  ];

  if (targetPoint) {
    xzSeries.push({
      name: "目标点侧视",
      type: "scatter",
      xAxisIndex: 1,
      yAxisIndex: 1,
      symbolSize: 14,
      data: [[targetPoint[0], targetPoint[2]]]
    });
  }

  return {
    title: [
      {
        text: props.title,
        left: "center",
        top: 0
      },
      {
        text: "俯视图 (X-Y)",
        left: "25%",
        top: 30,
        textStyle: { fontSize: 14 }
      },
      {
        text: "侧视图 (X-Z)",
        left: "72%",
        top: 30,
        textStyle: { fontSize: 14 }
      }
    ],
    tooltip: {
      trigger: "item"
    },
    legend: {
      top: 54
    },
    grid: [
      {
        left: "6%",
        top: 90,
        width: "40%",
        height: 300
      },
      {
        right: "6%",
        top: 90,
        width: "40%",
        height: 300
      }
    ],
    xAxis: [
      {
        type: "value",
        name: "X",
        min: -1,
        max: 1,
        gridIndex: 0
      },
      {
        type: "value",
        name: "X",
        min: -1,
        max: 1,
        gridIndex: 1
      }
    ],
    yAxis: [
      {
        type: "value",
        name: "Y",
        min: -1,
        max: 1,
        gridIndex: 0
      },
      {
        type: "value",
        name: "Z",
        min: -1.2,
        max: 0.4,
        gridIndex: 1
      }
    ],
    series: [...xySeries, ...xzSeries]
  };
});

function renderChart() {
  if (!chartRef.value) return;
  if (!chart) {
    chart = echarts.init(chartRef.value);
  }
  chart.setOption(chartOption.value, true);
}

function handleResize() {
  chart?.resize();
}

watch(chartOption, renderChart, { deep: true });

onMounted(() => {
  renderChart();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  chart?.dispose();
  chart = null;
});
</script>

<template>
  <el-card shadow="hover">
    <div ref="chartRef" class="chart-box" />
  </el-card>
</template>

<style scoped>
.chart-box {
  width: 100%;
  height: 420px;
}
</style>
