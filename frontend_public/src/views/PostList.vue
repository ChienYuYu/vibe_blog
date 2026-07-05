<!-- src/views/PostList.vue -->
<template>
  <div class="post-list-view">
    <h2 class="section-title">最新文章</h2>
    
    <article v-for="post in posts" :key="post.id" class="post-card">
      <h3 class="post-card-title">{{ post.title }}</h3>
      <div class="post-meta">📅 發布於：{{ formatDate(post.created_at) }}</div>
      <p class="post-card-summary">{{ truncateContent(post.content, 150) }}</p>
      
      <!-- 改用 router-link 導向指定文章網址 -->
      <router-link :to="'/posts/' + post.id" class="btn-readmore-link">
        繼續閱讀 <span class="arrow">→</span>
      </router-link>
    </article>

    <div v-if="posts.length === 0" class="no-posts">
      ☕ 這裡目前還沒有任何公開文章喔！
    </div>

    <!-- 分頁導覽 -->
    <div class="pagination" v-if="pagination.totalPages > 1">
      <button :disabled="pagination.currentPage === 1" @click="changePage(pagination.currentPage - 1)">上一頁</button>
      <span>{{ pagination.currentPage }} / {{ pagination.totalPages }}</span>
      <button :disabled="pagination.currentPage === pagination.totalPages" @click="changePage(pagination.currentPage + 1)">下一頁</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import api from '../api';

const posts = ref([]);
const pagination = reactive({ currentPage: 1, limit: 5, totalPages: 1 });

onMounted(() => {
  fetchPosts();
});

const fetchPosts = async (page = 1) => {
  try {
    const res = await api.get(`/posts?page=${page}&limit=${pagination.limit}`);
    posts.value = res.data.data;
    pagination.currentPage = res.data.pagination.currentPage;
    pagination.totalPages = res.data.pagination.totalPages;
  } catch (err) {
    console.error('讀取文章列表失敗', err);
  }
};

const changePage = (newPage) => {
  fetchPosts(newPage);
  window.scrollTo({ top: 350, behavior: 'smooth' }); // 切換分頁時滾動到列表頂部
};

const truncateContent = (text, length) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-TW', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
};
</script>

<style scoped>
.section-title {
  font-size: 1.5rem;
  margin-top: 0;
  margin-bottom: 25px;
  color: #34495e;
  border-bottom: 2px solid #3498db;
  padding-bottom: 10px;
  display: inline-block;
}
.post-card {
  background: white;
  border-radius: 10px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03);
  transition: transform 0.2s, box-shadow 0.2s;
}
.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.06);
}
.post-card-title { margin: 0 0 10px 0; font-size: 1.6rem; color: #1a2a3a; }
.post-meta { font-size: 0.85rem; color: #95a5a6; margin-bottom: 15px; }
.post-card-summary { font-size: 1.05rem; line-height: 1.7; color: #555; margin-bottom: 20px; white-space: pre-wrap; }

/* 連結按鈕樣式 */
.btn-readmore-link {
  display: inline-block;
  text-decoration: none;
  border: 2px solid #3498db;
  color: #3498db;
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-readmore-link:hover { background: #3498db; color: white; }
.btn-readmore-link .arrow { display: inline-block; transition: transform 0.2s; }
.btn-readmore-link:hover .arrow { transform: translateX(4px); }

.pagination { display: flex; justify-content: center; align-items: center; gap: 20px; margin-top: 20px; }
.pagination button { padding: 8px 16px; border: 1px solid #dcdfe6; background: white; border-radius: 6px; cursor: pointer; }
.pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
.no-posts { text-align: center; color: #95a5a6; padding: 40px; font-size: 1.1rem; }
</style>