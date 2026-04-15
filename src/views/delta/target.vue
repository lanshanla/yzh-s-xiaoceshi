<script setup lang="ts">
import { computed, watch } from "vue";
import { ElMessage } from "element-plus";
import DeltaParamCard from "@/views/delta/components/DeltaParamCard.vue";
import DeltaRobotChart from "@/views/delta/components/DeltaRobotChart.vue";
import {
  buildRobotPose,
  formatAngleText,
  formatPositionText,
  inverseKinematics,
  validateRobotParams
} from "@/utils/deltaRobot";
import { deltaRobotState, resetTargetResult } from "@/views/delta/state";

defineOptions({
  name: "DeltaTarget"
});

const paramsError = computed(() => validateRobotParams(deltaRobotState.params));

watch(
  () => ({ ...deltaRobotState.targetInput }),
  () => {
    resetTargetResult("目标坐标已修改，请重新点击求解");
  }
);

function solveTarget() {
  if (paramsError.value) {
    ElMessage.warning(paramsError.value);
    return;
  }

  const result = inverseKinematics(deltaRobotState.params, deltaRobotState.targetInput);
  deltaRobotState.targetResult = result;

  if (!result.reachable) {
    ElMessage.warning(result.message);
    return;
  }

  deltaRobotState.angleInput.theta1 = result.theta[0];
  deltaRobotState.angleInput.theta2 = result.theta[1];
  deltaRobotState.angleInput.theta3 = result.theta[2];
  ElMessage.success("目标坐标求解成功");
}

const pose = computed(() => {
  if (!deltaRobotState.targetResult.theta || paramsError.value) return null;

  return buildRobotPose(deltaRobotState.params, deltaRobotState.targetResult.theta, deltaRobotState.targetInput);
});

const targetPositionText = computed(() => formatPositionText(deltaRobotState.targetInput));

const angleText = computed(() => formatAngleText(deltaRobotState.targetResult.theta));
</script>

<template>
  <div class="page">
    <DeltaParamCard />

    <el-row :gutter="16">
      <el-col :xs="24" :lg="10">
        <el-card shadow="hover" class="panel-card">
          <template #header>
            <span>目标坐标求解</span>
          </template>

          <el-form label-width="90px">
            <el-form-item label="X">
              <el-input-number v-model="deltaRobotState.targetInput.x" :step="0.01" :precision="3" />
            </el-form-item>
            <el-form-item label="Y">
              <el-input-number v-model="deltaRobotState.targetInput.y" :step="0.01" :precision="3" />
            </el-form-item>
            <el-form-item label="Z">
              <el-input-number v-model="deltaRobotState.targetInput.z" :step="0.01" :precision="3" />
            </el-form-item>
          </el-form>

          <el-button type="primary" @click="solveTarget">开始求解</el-button>

          <el-alert v-if="paramsError" :title="paramsError" type="warning" :closable="false" class="status-box" />

          <div v-else class="status-box">
            <p>目标坐标：{{ targetPositionText }}</p>
            <p>求解状态：{{ deltaRobotState.targetResult.message }}</p>
            <p>反算角度：{{ angleText }}</p>
            <p>是否可达：{{ deltaRobotState.targetResult.reachable ? "可达" : "暂不可达" }}</p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="14">
        <DeltaRobotChart :pose="pose" title="目标坐标对应的机器人姿态" />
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

.status-box {
  margin-top: 18px;
  line-height: 1.9;
  color: var(--el-text-color-regular);
}
</style>
