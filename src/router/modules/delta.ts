export default {
  path: "/delta",
  meta: {
    title: "Delta机器人",
    icon: "ep:operation"
  },
  children: [
    {
      path: "/delta/angles",
      name: "DeltaAngles",
      component: () => import("@/views/delta/angles.vue"),
      meta: {
        title: "角度影响演示"
      }
    },
    {
      path: "/delta/target",
      name: "DeltaTarget",
      component: () => import("@/views/delta/target.vue"),
      meta: {
        title: "目标坐标求解"
      }
    }
  ]
} satisfies RouteConfigsTable;
