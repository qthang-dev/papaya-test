import { createRouter, createWebHistory } from "vue-router";

import HomePage from "../pages/HomePage.vue";
// import Challenge06Page from "../pages/Challenge06Page.vue";
// import Challenge07Page from "../pages/Challenge07Page.vue";
// import Challenge09Page from "../pages/Challenge09Page.vue";

export default createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: HomePage
    },
    // {
    //   path: "/challenges/06",
    //   component: Challenge06Page
    // },
    // {
    //   path: "/challenges/07",
    //   component: Challenge07Page
    // },
    // {
    //   path: "/challenges/09",
    //   component: Challenge09Page
    // }
  ]
});