const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(cors());

// 【核心設定】開放 uploads 資料夾為靜態資源，讓前端能直接透過 URL 讀取圖片
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const JWT_SECRET = 'your_jwt_secret_key_here'; 
const PORT = 3000;

// 確保 uploads 資料夾存在
if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

// 設定 Multer 圖片儲存機制
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // 使用時間戳防重複，並保留原始副檔名
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 1. 初始化資料庫（追加 avatar 與 banner 欄位）
// ==========================================
// const db = new sqlite3.Database(':memory:', (err) => { // 測試用記憶體資料庫，若要持久化請改為 'blog.db'
//     if (err) return console.error(err.message);
//     console.log('Connected to the SQlite database.');
// });

const db = new sqlite3.Database('blog.db', (err) => { // 測試用記憶體資料庫，若要持久化請改為 'blog.db'
    if (err) return console.error(err.message);
    console.log('Connected to the SQlite database.');
});

db.serialize(() => {
    // 建立文章表
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        is_public INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT (datetime('now', '+8 hours'))
    )`);

    // 建立使用者表
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )`, () => {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        db.run(`INSERT OR IGNORE INTO users (username, password) VALUES ('admin', ?)`, [hashedPassword]);
    });

    // 建立個人公開資訊表 (追加 avatar, banner 欄位)
    db.run(`CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        display_name TEXT NOT NULL,
        bio TEXT,
        slogan TEXT,
        avatar TEXT,
        banner TEXT
    )`, () => {
        db.get(`SELECT COUNT(*) as count FROM profile`, [], (err, row) => {
            if (!err && row.count === 0) {
                db.run(`INSERT INTO profile (display_name, bio, slogan, avatar, banner) VALUES ('我的部落格名稱', '這是預設的自我介紹內容...', '這是預設的每日標語', '', '')`);
            }
        });
    });
});

// ==========================================
// 2. 權限驗證 Middleware
// ==========================================
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) return res.status(403).json({ error: 'Token 無效或已過期' });
            if (user.username !== 'admin') return res.status(403).json({ error: '權限不足' });
            req.user = user;
            next();
        });
    } else {
        res.status(401).json({ error: '未提供驗證 Token' });
    }
};

const identifyUser = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (!err && user.username === 'admin') req.isAdmin = true;
            next();
        });
    } else {
        req.isAdmin = false;
        next();
    }
};

// ==========================================
// 3. API 路由
// ==========================================

// 【登入 API】
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: '帳號或密碼錯誤' });
        const isPasswordValid = bcrypt.compareSync(password, user.password);
        if (!isPasswordValid) return res.status(400).json({ error: '帳號或密碼錯誤' });
        const token = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ message: '登入成功', token });
    });
});

// 【讀取多筆文章】
app.get('/api/posts', identifyUser, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;
    const whereClause = req.isAdmin ? 'WHERE 1=1' : 'WHERE is_public = 1';

    db.get(`SELECT COUNT(*) as total FROM posts ${whereClause}`, [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        const totalItems = row.total;
        const totalPages = Math.ceil(totalItems / limit);

        db.all(`SELECT * FROM posts ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ data: rows, pagination: { currentPage: page, limit: limit, totalItems: totalItems, totalPages: totalPages } });
        });
    });
});

// 【讀取單筆文章】
app.get('/api/posts/:id', identifyUser, (req, res) => {
    const { id } = req.params;
    db.get(`SELECT * FROM posts WHERE id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row || (row.is_public === 0 && !req.isAdmin)) return res.status(404).json({ error: '找不到該文章' });
        res.json(row);
    });
});

// 【新增文章】
app.post('/api/posts', authenticateJWT, (req, res) => {
    const { title, content, is_public } = req.body;
    if (!title || !content) return res.status(400).json({ error: '標題與內容不能為空' });
    const status = (is_public === undefined) ? 1 : (is_public ? 1 : 0);
    db.run(`INSERT INTO posts (title, content, is_public) VALUES (?, ?, ?)`, [title, content, status], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: '文章新增成功', postId: this.lastID });
    });
});

// 【修改文章】
app.put('/api/posts/:id', authenticateJWT, (req, res) => {
    const { id } = req.params;
    const { title, content, is_public } = req.body;
    if (!title || !content) return res.status(400).json({ error: '標題與內容不能為空' });
    const status = (is_public === undefined) ? 1 : (is_public ? 1 : 0);
    db.run(`UPDATE posts SET title = ?, content = ?, is_public = ? WHERE id = ?`, [title, content, status, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: '找不到該文章' });
        res.json({ message: '文章修改成功' });
    });
});

// 【刪除文章】
app.delete('/api/posts/:id', authenticateJWT, (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM posts WHERE id = ?`, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: '文章刪除成功' });
    });
});


// ==========================================
// 4. 個人公開資訊 & 圖片上傳 API 路由
// ==========================================

// 【讀取個人公開資訊】 - 訪客免 Token
app.get('/api/profile', (req, res) => {
    db.get(`SELECT display_name, bio, slogan, avatar, banner FROM profile LIMIT 1`, [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || { display_name: '', bio: '', slogan: '', avatar: '', banner: '' });
    });
});

// 【修改個人公開資訊 + 圖片上傳】 - 僅限管理員
// 支援同時傳入 avatar 與 banner 圖檔
app.put('/api/profile', authenticateJWT, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'banner', maxCount: 1 }]), (req, res) => {
    const { display_name, bio, slogan } = req.body;
    if (!display_name) return res.status(400).json({ error: '顯示名稱不能為空' });

    // 先捞出舊的圖片路徑
    db.get(`SELECT avatar, banner FROM profile LIMIT 1`, [], (err, currentProfile) => {
        if (err) return res.status(500).json({ error: err.message });

        // 如果前端有傳新圖，改用新圖的相對網址路徑，否則保留舊有路徑
        const avatarPath = (req.files && req.files['avatar']) ? `/uploads/${req.files['avatar'][0].filename}` : currentProfile.avatar;
        const bannerPath = (req.files && req.files['banner']) ? `/uploads/${req.files['banner'][0].filename}` : currentProfile.banner;

        db.run(
            `UPDATE profile SET display_name = ?, bio = ?, slogan = ?, avatar = ?, banner = ? WHERE id = 1`,
            [display_name, bio, slogan, avatarPath, bannerPath],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ 
                    message: '個人公開資訊與圖片更新成功',
                    avatar: avatarPath,
                    banner: bannerPath
                });
            }
        );
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});