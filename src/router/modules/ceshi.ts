export default {
  path: "/ceshi",
  meta: {
    title: "测试"
  },
  children: [
    {
      path: "/ceshi/ceshi",
      name: "ceshi",
      component: () => import("@/views/ceshi/ceshi.vue"),
      meta: {
        title: "测试yix下"
      }
    },
    {
      path: "/ceshi/jieguo",
      name: "ceshijieguo",
      component: () => import("@/views/ceshi/jieguo.vue"),
      meta: {
        title: "测试结果"
      }
    }
  ]
} satisfies RouteConfigsTable;
