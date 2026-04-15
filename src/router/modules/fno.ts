// src/router/modules/fno.ts
export default {
  path: "/fno", // 父路由路径
  meta: {
    title: "FNO实验成果",
    icon: "ep:line-chart"
  },
  children: [
    {
      // 子路由用相对路径（相对于父路由path），和你的测试路由逻辑一致
      path: "/fno/index", // 完整路径会自动拼接为：/fno + /index → /fno/index
      name: "FnoIndex",
      component: () => import("@/views/fno/index.vue"), // 确保这个文件存在
      meta: {
        title: "成果总览"
      }
    }
  ]
} satisfies RouteConfigsTable;
