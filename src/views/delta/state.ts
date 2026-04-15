import { computed, reactive } from "vue";
import type { JointAngles, RobotParams, RobotPosition } from "@/utils/deltaRobot";

export const defaultRobotParams: RobotParams = {
  R: 0.3,
  r: 0.1,
  L1: 0.4,
  L2: 0.85
};

export const defaultJointAngles: JointAngles = [-20, -20, -20];

export const deltaRobotState = reactive({
  params: { ...defaultRobotParams },
  angleInput: {
    theta1: defaultJointAngles[0],
    theta2: defaultJointAngles[1],
    theta3: defaultJointAngles[2]
  },
  targetInput: {
    x: 0,
    y: 0,
    z: -0.65
  } as RobotPosition,
  targetResult: {
    reachable: false,
    message: "请输入目标坐标后开始求解",
    theta: null as JointAngles | null
  }
});

export const currentAngles = computed<JointAngles>(() => [
  deltaRobotState.angleInput.theta1,
  deltaRobotState.angleInput.theta2,
  deltaRobotState.angleInput.theta3
]);

export function resetRobotParams() {
  Object.assign(deltaRobotState.params, defaultRobotParams);
}

export function resetTargetResult(message = "参数已更新，请重新点击求解") {
  deltaRobotState.targetResult.reachable = false;
  deltaRobotState.targetResult.message = message;
  deltaRobotState.targetResult.theta = null;
}
