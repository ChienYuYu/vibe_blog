<!-- src/views/PostDetail.vue -->
<template>
  <div class="post-detail-view">
    <!-- 改用 router-link 回到首頁網址 -->
    <router-link to="/" class="btn-back">← 返回文章列表</router-link>
    
    <article class="full-post" v-if="post">
      <h1 class="post-detail-title">{{ post.title }}</h1>
      <div class="post-meta-detail">⏰ 發布時間：{{ formatDate(post.created_at) }}</div>
      <!-- 完美呈現後台輸入的 \n 換行與所有連續空格 -->
      <div class="post-detail-content">{{ post.content }}</div>
    </article>

    <div v-else-if="loading" class="loading-box">載入文章中...</div>
    <div v-else class="error-box">找不到該文章，或該文章已被設為非公開。</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router'; // 取得當前網址參數的工具
import api from '../api';

const route = useRoute();
const post = ref(null);
const loading = ref(true);

onMounted(() => {
  // 從網址路徑中取得 :id (例如 /posts/5 則 id 為 "5")
  const postId = route.params.id;
  fetchPostDetail(postId);
});

const fetchPostDetail = async (id) => {
  try {
    const res = await api.get(`/posts/${id}`);
    post.value = res.data;
  } catch (err) {
    console.error('讀取文章內容失敗', err);
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-TW', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
};
</script>

<style scoped>
.btn-back {
  display: inline-block;
  text-decoration: none;
  background: #f0f2f5;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 600;
  margin-bottom: 25px;
  color: #606266;
}
.btn-back:hover { background: #e4e7ed; }

.full-post { background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 15px rgba(0,0,0,0.03); }
.post-detail-title { font-size: 2.3rem; margin: 0 0 15px 0; color: #1a2a3a; line-height: 1.3; }
.post-meta-detail { font-size: 0.9rem; color: #9c9c9c; border-bottom: 1px solid #eeeeee; padding-bottom: 20px; margin-bottom: 30px; }
.post-detail-content { font-size: 1.15rem; line-height: 1.9; color: #2c3e50; white-space: pre-wrap; word-break: break-word; }
.loading-box, .error-box { text-align: center; padding: 40px; color: #7f8c8d; font-size: 1.1rem; }
</style>