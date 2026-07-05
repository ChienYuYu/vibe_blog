// src/router.js
import { createRouter, createWebHistory } from 'vue-router';
import PostList from './views/PostList.vue';
import PostDetail from './views/PostDetail.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: PostList
  },
  {
    path: '/posts/:id',
    name: 'PostDetail',
    component: PostDetail
  }
];

const router = createRouter({
  history: createWebHistory(), // 使用漂亮的 HTML5 History 網址模式
  routes
});

export default router;