<script setup lang="ts">
import { reactive, watch } from "vue";
import { ElMessage } from "element-plus";
import { deltaRobotState, defaultRobotParams, resetRobotParams, resetTargetResult } from "@/views/delta/state";
import { validateRobotParams } from "@/utils/deltaRobot";

const form = reactive({ ...deltaRobotState.params });

watch(
  () => deltaRobotState.params,
  value => {
    Object.assign(form, value);
  },
  { deep: true }
);

function applyParams() {
  const message = validateRobotParams(form);
  if (message) {
    ElMessage.warning(message);
    return;
  }

  Object.assign(deltaRobotState.params, form);
  resetTargetResult();
  ElMessage.success("机器人参数已更新");
}

function restoreDefaultParams() {
  resetRobotParams();
  Object.assign(form, defaultRobotParams);
  resetTargetResult("已恢复默认参数，请重新查看结果");
  ElMessage.success("已恢复默认参数");
}
</script>

<template>
  <el-card shadow="hover" class="param-card">
    <template #header>
      <div class="card-header">
        <span>机器人参数设置</span>
        <span class="card-tip">修改参数后，两个页面都会一起使用新形态</span>
      </div>
    </template>

    <el-form label-width="96px" class="param-form">
      <div class="param-grid">
        <el-form-item label="R">
          <el-input-number v-model="form.R" :min="0.01" :step="0.01" :precision="3" />
        </el-form-item>
        <el-form-item label="r">
          <el-input-number v-model="form.r" :min="0.01" :step="0.01" :precision="3" />
        </el-form-item>
        <el-form-item label="L1">
          <el-input-number v-model="form.L1" :min="0.01" :step="0.01" :precision="3" />
        </el-form-item>
        <el-form-item label="L2">
          <el-input-number v-model="form.L2" :min="0.01" :step="0.01" :precision="3" />
        </el-form-item>
      </div>

      <div class="btn-row">
        <el-button type="primary" @click="applyParams">应用参数</el-button>
        <el-button @click="restoreDefaultParams">恢复默认参数</el-button>
      </div>
    </el-form>
  </el-card>
</template>

<style scoped>
.param-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.card-tip {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.param-form {
  width: 100%;
}

.param-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px 16px;
}

.btn-row {
  display: flex;
  gap: 12px;
  padding-top: 8px;
}
</style>
