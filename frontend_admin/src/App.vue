<!-- src/App.vue -->
<template>
  <div class="admin-fullscreen-wrapper">
    <!-- ==================== 1. 登入介面 ==================== -->
    <div v-if="!isLoggedIn" class="login-card">
      <h2>部落格管理後台</h2>
      <div class="form-group">
        <label>帳號</label>
        <input v-model="loginForm.username" type="text" placeholder="請輸入帳號" />
      </div>
      <div class="form-group">
        <label>密碼</label>
        <input v-model="loginForm.password" type="password" placeholder="請輸入密碼" @keyup.enter="handleLogin" />
      </div>
      <button class="btn btn-primary" @click="handleLogin">登入</button>
    </div>

    <!-- ==================== 2. 滿版後台管理主介面 ==================== -->
    <div v-else class="dashboard-16-9">
      <header class="main-header">
        <h1>後台管理系統</h1>
        <div class="user-info">
          <span>歡迎，Admin</span>
          <button class="btn btn-danger btn-sm" @click="handleLogout">登出</button>
        </div>
      </header>

      <main class="main-content-split">
        <!-- 左側：功能設定區 (45%) -->
        <div class="form-section">
          <!-- 功能切換頁籤 Tabs -->
          <div class="admin-tabs">
            <button :class="['tab-btn', activeTab === 'post' ? 'active' : '']" @click="activeTab = 'post'">
              📝 文章管理
            </button>
            <button :class="['tab-btn', activeTab === 'profile' ? 'active' : '']" @click="activeTab = 'profile'">
              👤 個人資訊設定
            </button>
          </div>

          <!-- 分頁內容 A：文章管理 -->
          <div v-if="activeTab === 'post'" class="tab-content">
            <h2>{{ isEditing ? '編輯文章' : '新增文章' }}</h2>
            
            <div class="form-group">
              <label>文章標題</label>
              <input v-model="postForm.title" type="text" placeholder="請輸入標題" />
            </div>

            <div class="form-group toggle-group">
              <label class="switch-label">
                <input type="checkbox" v-model="postForm.is_public" />
                <span class="slider"></span>
              </label>
              <span class="toggle-text">
                目前設定：
                <strong :class="postForm.is_public ? 'text-success' : 'text-muted'">
                  {{ postForm.is_public ? '公開發布' : '非公開 (草稿)' }}
                </strong>
              </span>
            </div>

            <div class="form-group flex-grow-input">
              <label>文章內容</label>
              <textarea v-model="postForm.content" placeholder="請輸入內容...支持 Enter 換行與連續空格"></textarea>
            </div>

            <div class="btn-group">
              <button class="btn btn-success" @click="savePost">儲存文章</button>
              <button v-if="isEditing" class="btn btn-secondary" @click="cancelEdit">取消編輯</button>
            </div>
          </div>

          <!-- 分頁內容 B：個人資訊與圖片設定 -->
          <div v-if="activeTab === 'profile'" class="tab-content-profile">
            <h2>個人公開資訊</h2>
            
            <div class="scrollable-form-container">
              <div class="form-group">
                <label>前端顯示名稱</label>
                <input v-model="profileForm.display_name" type="text" placeholder="例如：傑克的技術空間" />
              </div>

              <div class="form-group">
                <label>前端顯示標語 (Slogan)</label>
                <input v-model="profileForm.slogan" type="text" placeholder="例如：保持渴望，保持愚蠢。" />
              </div>

              <!-- 新增：大頭照上傳區與預覽 -->
              <div class="form-group image-upload-block">
                <label>個人大頭照</label>
                <div class="preview-box avatar-preview">
                  <img v-if="avatarPreview" :src="avatarPreview" alt="Avatar Preview" />
                  <div v-else class="placeholder-text">暫無大頭照</div>
                </div>
                <input type="file" accept="image/*" @change="onAvatarChange" />
              </div>

              <!-- 新增：網站 Banner 上傳區與預覽 -->
              <div class="form-group image-upload-block">
                <label>網站 Banner 封面照</label>
                <div class="preview-box banner-preview">
                  <img v-if="bannerPreview" :src="bannerPreview" alt="Banner Preview" />
                  <div v-else class="placeholder-text">暫無 Banner 封面圖</div>
                </div>
                <input type="file" accept="image/*" @change="onBannerChange" />
              </div>

              <div class="form-group">
                <label>自我介紹內容</label>
                <textarea v-model="profileForm.bio" rows="6" placeholder="請填寫自我介紹...同樣支援 pre-wrap 換行與空格"></textarea>
              </div>
            </div>

            <div class="btn-group" style="margin-top: 15px;">
              <button class="btn btn-primary" @click="saveProfile">儲存個人設定</button>
            </div>
          </div>
        </div>

        <!-- 右側：文章列表與分頁 (55%) -->
        <div class="list-section">
          <h2>文章列表</h2>
          <div class="table-wrapper">
            <table class="post-table">
              <thead>
                <tr>
                  <th width="8%">ID</th>
                  <th width="37%">標題</th>
                  <th width="15%">狀態</th>
                  <th width="20%">發布時間</th>
                  <th width="20%">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="post in posts" :key="post.id">
                  <td>{{ post.id }}</td>
                  <td class="ellipsis-text" :title="post.title">{{ post.title }}</td>
                  <td>
                    <span :class="['badge', post.is_public ? 'badge-success' : 'badge-muted']">
                      {{ post.is_public ? '公開' : '非公開' }}
                    </span>
                  </td>
                  <td>{{ formatDate(post.created_at) }}</td>
                  <td>
                    <button class="btn btn-warning btn-sm" @click="editPost(post)">編輯</button>
                    <button class="btn btn-danger btn-sm" @click="deletePost(post.id)">刪除</button>
                  </td>
                </tr>
                <tr v-if="posts.length === 0">
                  <td colspan="5" style="text-align: center; padding: 20px;">暫無文章</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 分頁控制組 -->
          <div class="pagination" v-if="pagination.totalPages > 1">
            <button :disabled="pagination.currentPage === 1" @click="changePage(pagination.currentPage - 1)">上一頁</button>
            <span>頁次：{{ pagination.currentPage }} / {{ pagination.totalPages }}</span>
            <button :disabled="pagination.currentPage === pagination.totalPages" @click="changePage(pagination.currentPage + 1)">下一頁</button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import api from './api';

const BACKEND_URL = 'http://localhost:3000'; // 後端主機網址

const isLoggedIn = ref(false);
const isEditing = ref(false);
const currentPostId = ref(null);
const posts = ref([]);
const activeTab = ref('post'); 

const loginForm = reactive({ username: '', password: '' });
const postForm = reactive({ title: '', content: '', is_public: true });
const pagination = reactive({ currentPage: 1, limit: 8, totalPages: 1 });

// 個人資訊狀態
const profileForm = reactive({ display_name: '', bio: '', slogan: '' });
const selectedAvatarFile = ref(null);
const selectedBannerFile = ref(null);
const avatarPreview = ref('');
const bannerPreview = ref('');

onMounted(() => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    isLoggedIn.value = true;
    initDashboard();
  }
});

const initDashboard = () => {
  fetchPosts();
  fetchProfile();
};

const handleLogin = async () => {
  try {
    const res = await api.post('/login', loginForm);
    localStorage.setItem('admin_token', res.data.token);
    isLoggedIn.value = true;
    alert('登入成功！');
    initDashboard();
  } catch (err) {
    alert(err.response?.data?.error || '登入失敗');
  }
};

const handleLogout = () => {
  localStorage.removeItem('admin_token');
  isLoggedIn.value = false;
  posts.value = [];
  alert('已成功登出');
};

// --- 處理圖片選取與前端即時預覽 ---
const onAvatarChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedAvatarFile.value = file;
    avatarPreview.value = URL.createObjectURL(file); // 建立暫時本地預覽路徑
  }
};

const onBannerChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedBannerFile.value = file;
    bannerPreview.value = URL.createObjectURL(file);
  }
};

// --- 個人資訊 API 串接 ---
const fetchProfile = async () => {
  try {
    const res = await api.get('/profile');
    profileForm.display_name = res.data.display_name;
    profileForm.bio = res.data.bio;
    profileForm.slogan = res.data.slogan;
    
    // 拼湊完整的後端圖片 URL
    avatarPreview.value = res.data.avatar ? `${BACKEND_URL}${res.data.avatar}` : '';
    bannerPreview.value = res.data.banner ? `${BACKEND_URL}${res.data.banner}` : '';
  } catch (err) {
    console.error('讀取個人公開資訊失敗');
  }
};

const saveProfile = async () => {
  if (!profileForm.display_name) {
    alert('顯示名稱為必填項目');
    return;
  }

  // 因為要傳送檔案，改用 FormData 格式封裝包裝
  const formData = new FormData();
  formData.append('display_name', profileForm.display_name);
  formData.append('slogan', profileForm.slogan);
  formData.append('bio', profileForm.bio);
  
  if (selectedAvatarFile.value) {
    formData.append('avatar', selectedAvatarFile.value);
  }
  if (selectedBannerFile.value) {
    formData.append('banner', selectedBannerFile.value);
  }

  try {
    // 傳送時，Axios 會自動根據 FormData 調整為 multipart/form-data 標頭
    const res = await api.put('/profile', formData);
    alert('個人公開資訊與圖片更新成功！');
    selectedAvatarFile.value = null;
    selectedBannerFile.value = null;
    // 重新校正更新後的新圖片路徑
    avatarPreview.value = res.data.avatar ? `${BACKEND_URL}${res.data.avatar}` : '';
    bannerPreview.value = res.data.banner ? `${BACKEND_URL}${res.data.banner}` : '';
  } catch (err) {
    alert(err.response?.data?.error || '儲存設定失敗');
  }
};

// --- 文章 CRUD 功能 ---
const fetchPosts = async (page = 1) => {
  try {
    const res = await api.get(`/posts?page=${page}&limit=${pagination.limit}`);
    posts.value = res.data.data;
    pagination.currentPage = res.data.pagination.currentPage;
    pagination.totalPages = res.data.pagination.totalPages;
  } catch (err) {
    alert('讀取文章失敗');
  }
};

const savePost = async () => {
  if (!postForm.title || !postForm.content) {
    alert('請填寫完整標題與內容');
    return;
  }
  const payload = { title: postForm.title, content: postForm.content, is_public: postForm.is_public ? 1 : 0 };
  try {
    if (isEditing.value) {
      await api.put(`/posts/${currentPostId.value}`, payload);
      alert('文章更新成功！');
    } else {
      await api.post('/posts', payload);
      alert('文章發布成功！');
    }
    resetForm();
    fetchPosts(pagination.currentPage);
  } catch (err) {
    alert(err.response?.data?.error || '操作失敗');
  }
};

const editPost = (post) => {
  activeTab.value = 'post'; 
  isEditing.value = true;
  currentPostId.value = post.id;
  postForm.title = post.title;
  postForm.content = post.content;
  postForm.is_public = post.is_public === 1;
};

const deletePost = async (id) => {
  if (!confirm('確定要刪除這篇文章嗎？')) return;
  try {
    await api.delete(`/posts/${id}`);
    alert('文章已刪除');
    const targetPage = posts.value.length === 1 && pagination.currentPage > 1 ? pagination.currentPage - 1 : pagination.currentPage;
    fetchPosts(targetPage);
  } catch (err) {
    alert(err.response?.data?.error || '刪除失敗');
  }
};

const changePage = (newPage) => { fetchPosts(newPage); };
const cancelEdit = () => { resetForm(); };
const resetForm = () => {
  isEditing.value = false;
  currentPostId.value = null;
  postForm.title = '';
  postForm.content = '';
  postForm.is_public = true;
};
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString();
};
</script>

<style scoped>
/* 基礎全畫面滿版排版 */
.admin-fullscreen-wrapper {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f0f2f5;
  height: 100vh;   
  width: 100vw;    
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden; 
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
}

.dashboard-16-9 {
  width: 100%;     
  height: 100%;    
  background: white;
  display: flex;
  flex-direction: column; 
  overflow: hidden;
}

.main-header {
  background: #2c3e50;
  color: white;
  padding: 0 30px;
  height: 70px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}
.main-header h1 { margin: 0; font-size: 1.4rem; letter-spacing: 1px; }
.user-info { display: flex; align-items: center; gap: 20px; }

.main-content-split {
  flex: 1;
  display: grid;
  grid-template-columns: 45fr 55fr; 
  gap: 30px;
  padding: 30px;
  min-height: 0; 
}

.form-section, .list-section {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* Tab 導覽列 */
.admin-tabs {
  display: flex;
  gap: 10px;
  border-bottom: 2px solid #e8eaec;
  margin-bottom: 20px;
  flex-shrink: 0;
}
.tab-btn {
  background: none;
  border: none;
  padding: 10px 20px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  color: #7f8c8d;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
}
.tab-btn:hover { color: #3498db; }
.tab-btn.active {
  color: #3498db;
  border-bottom-color: #3498db;
}

/* 分頁內容器 */
.tab-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

/* 設定檔區塊可獨立上下滾動，避免欄位被截斷 */
.tab-content-profile {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.scrollable-form-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
}

.tab-content h2, .tab-content-profile h2, .list-section h2 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.2rem;
  color: #34495e;
  border-left: 4px solid #3498db;
  padding-left: 10px;
}

/* 表單元件 */
.form-group {
  margin-bottom: 15px;
  flex-shrink: 0;
}
.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  color: #7f8c8d;
}
.form-group input[type="text"],
.form-group input[type="password"] {
  width: 100%;
  padding: 10px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-sizing: border-box;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;
}

/* 加上點擊輸入框時的藍色高亮效果，視覺質感會更好 */
.form-group input[type="text"]:focus,
.form-group input[type="password"]:focus {
  border-color: #3498db;
}

/* 圖片預覽排版樣式 */
.image-upload-block {
  background-color: #fdfdfd;
  padding: 12px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
}
.preview-box {
  background: #eaecf0;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
}
.preview-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.placeholder-text {
  color: #909399;
  font-size: 0.85rem;
}
/* 圓形大頭貼預覽：1:1 比例 */
.avatar-preview {
  width: 80px;
  height: 80px;
  border-radius: 50%;
}
/* 網站橫幅預覽：常見的寬高比 */
.banner-preview {
  width: 100%;
  height: 120px;
}

/* Switch 按鈕 */
.toggle-group {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}
.switch-label {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
  margin-bottom: 0 !important;
}
.switch-label input { opacity: 0; width: 0; height: 0; }
.slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #ccc;
  transition: .3s;
  border-radius: 34px;
}
.slider:before {
  position: absolute;
  content: "";
  height: 18px; width: 18px;
  left: 4px; bottom: 4px;
  background-color: white;
  transition: .3s;
  border-radius: 50%;
}
input:checked + .slider { background-color: #2ecc71; }
input:checked + .slider:before { transform: translateX(24px); }
.toggle-text { font-size: 0.95rem; color: #555; }
.text-success { color: #2ecc71; }
.text-muted { color: #95a5a6; }

/* 內文滿版 */
.flex-grow-input {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.flex-grow-input textarea, .scrollable-form-container textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-sizing: border-box;
  font-size: 0.95rem;
  resize: none; 
  font-family: inherit;
  white-space: pre-wrap;
  background-color: #fafafa;
}
.flex-grow-input textarea {
  flex: 1; 
}

/* 右側列表 */
.table-wrapper {
  flex: 1;
  overflow-y: auto; 
  border: 1px solid #e8eaec;
  border-radius: 6px;
  background: #ffffff;
}
.post-table { width: 100%; border-collapse: collapse; }
.post-table th, .post-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #efefef;
  font-size: 0.95rem;
}
.post-table th {
  background: #f8f9fa;
  color: #515a6e;
  position: sticky; 
  top: 0;
  z-index: 1;
}
.post-table tr:hover { background-color: #f8f9fa; }
.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
}
.badge-success { background-color: #2ecc71; }
.badge-muted { background-color: #95a5a6; }
.ellipsis-text {
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 通用按鈕 */
.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
}
.btn:hover { opacity: 0.9; }
.btn-sm { padding: 6px 12px; font-size: 0.85rem; margin-right: 5px; }
.btn-primary { background: #3498db; color: white; width: 100%; }
.btn-success { background: #2ecc71; color: white; }
.btn-warning { background: #f1c40f; color: #333; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: #95a5a6; color: white; }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-group { display: flex; gap: 10px; flex-shrink: 0; }

.pagination {
  margin-top: 15px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  flex-shrink: 0;
}
.pagination button {
  padding: 6px 14px;
  border: 1px solid #dcdfe6;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}
.pagination button:disabled { opacity: 0.5; }
</style>