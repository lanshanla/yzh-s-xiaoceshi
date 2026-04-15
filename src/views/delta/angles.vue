<script setup lang="ts">
import { computed } from "vue";
import DeltaParamCard from "@/views/delta/components/DeltaParamCard.vue";
import DeltaRobotChart from "@/views/delta/components/DeltaRobotChart.vue";
import { buildRobotPose, formatPositionText, forwardKinematics, validateRobotParams } from "@/utils/deltaRobot";
import { currentAngles, deltaRobotState } from "@/views/delta/state";

defineOptions({
  name: "DeltaAngles"
});

const paramsError = computed(() => validateRobotParams(deltaRobotState.params));

const forwardResult = computed(() =>
  paramsError.value ? null : forwardKinematics(deltaRobotState.params, currentAngles.value)
);

const currentPositionText = computed(() =>
  forwardResult.value ? formatPositionText(forwardResult.value.position) : "--"
);

const pose = computed(() => (paramsError.value ? null : buildRobotPose(deltaRobotState.params, currentAngles.value)));
</script>

<template>
  <div class="page">
    <DeltaParamCard />

    <el-row :gutter="16">
      <el-col :xs="24" :lg="10">
        <el-card shadow="hover" class="panel-card">
          <template #header>
            <span>三轴角度控制</span>
          </template>

          <div class="angle-block">
            <span class="angle-label">轴 1</span>
            <el-slider v-model="deltaRobotState.angleInput.theta1" :min="-160" :max="30" :step="1" show-input />
          </div>
          <div class="angle-block">
            <span class="angle-label">轴 2</span>
            <el-slider v-model="deltaRobotState.angleInput.theta2" :min="-160" :max="30" :step="1" show-input />
          </div>
          <div class="angle-block">
            <span class="angle-label">轴 3</span>
            <el-slider v-model="deltaRobotState.angleInput.theta3" :min="-160" :max="30" :step="1" show-input />
          </div>

          <el-alert v-if="paramsError" :title="paramsError" type="warning" :closable="false" />

          <div v-else class="result-box">
            <p>当前末端坐标：{{ currentPositionText }}</p>
            <p>
              当前参数：R={{ deltaRobotState.params.R }}，r={{ deltaRobotState.params.r }}， L1={{
                deltaRobotState.params.L1
              }}，L2={{ deltaRobotState.params.L2 }}
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="14">
        <DeltaRobotChart :pose="pose" title="角度变化对机器人姿态的影响" />
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  height: 100%;
}

.angle-block {
  margin-bottom: 18px;
}

.angle-label {
  display: inline-block;
  margin-bottom: 8px;
  font-weight: 600;
}

.result-box {
  margin-top: 20px;
  line-height: 1.9;
  color: var(--el-text-color-regular);
}
</style>
