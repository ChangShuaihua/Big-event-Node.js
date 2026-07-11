# 大事件后台 API 服务

基于 Node.js + Express 的 RESTful API 服务，为"大事件"项目提供用户认证、文章分类和文章管理等后台接口。

## 技术栈

| 技术            | 说明                          |
| --------------- | ----------------------------- |
| Express         | Web 应用框架                  |
| MySQL + mysql2  | 数据库存储与连接              |
| JWT             | Token 身份认证               |
| bcryptjs        | 密码加密                     |
| Joi             | 请求数据校验                 |
| Multer          | 文件上传处理                 |
| CORS            | 跨域资源共享                 |

## 项目结构

```
api_server/
├── app.js                  # 应用入口，中间件注册，路由挂载
├── config.js               # 全局配置（JWT 密钥、过期时间）
├── package.json            # 依赖列表
├── db/
│   └── index.js            # 数据库连接池
├── router/
│   ├── user.js             # 用户路由（注册/登录）
│   ├── userinfo.js         # 用户信息路由（查询/更新/改密/头像）
│   ├── artcate.js          # 文章分类路由（增删改查）
│   └── article.js          # 文章路由（发布/列表）
├── router_handler/
│   ├── user.js             # 用户路由处理函数
│   ├── userinfo.js         # 用户信息处理函数
│   ├── artcate.js          # 文章分类处理函数
│   └── article.js          # 文章处理函数
├── schema/
│   ├── user.js             # 用户相关校验规则
│   ├── artcate.js          # 文章分类校验规则
│   └── article.js          # 文章校验规则
└── uploads/                # 上传文件存放目录
```

## 快速开始

### 1. 环境要求

- Node.js >= 12.x
- MySQL 5.7+

### 2. 安装依赖

```bash
cd api_server
npm install
```

### 3. 配置数据库

在 [db/index.js](db/index.js) 中修改为你的数据库连接信息：

```js
const db = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: 'your_password',
  database: 'my_db_01'
});
```

### 4. 创建数据表

在 `my_db_01` 数据库中创建以下表：

```sql
-- 用户表
CREATE TABLE ev_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(255),
  email VARCHAR(255),
  user_pic TEXT
);

-- 文章分类表
CREATE TABLE ev_article_cate (
  Id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  alias VARCHAR(255) NOT NULL,
  is_delete TINYINT DEFAULT 0
);

-- 文章表
CREATE TABLE ev_articles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  cover_img VARCHAR(255),
  pub_date DATETIME,
  state VARCHAR(50),
  cate_id INT,
  author_id INT,
  is_delete TINYINT DEFAULT 0
);
```

### 5. 启动服务

```bash
node app.js
```

服务运行在 **http://127.0.0.1:3007**

## API 接口文档

### 统一响应格式

```json
{
  "status": 0,       // 0 = 成功, 1 = 失败
  "message": "...",   // 提示信息
  "data": {}          // 响应数据（可选）
}
```

### 用户认证 — `/api`

> 以下接口无需 Token 认证。

| 方法   | 路径            | 说明         | 请求体                                  |
| ------ | --------------- | ------------ | --------------------------------------- |
| POST   | `/api/reguser`  | 注册新用户   | `{ username, password }`                |
| POST   | `/api/login`    | 用户登录     | `{ username, password }`                |

登录成功返回 Token（格式：`Bearer <token>`）。

### 用户信息 — `/my`

> 以下接口需在请求头携带 `Authorization: Bearer <token>`。

| 方法   | 路径                  | 说明             | 请求体 / 说明                    |
| ------ | --------------------- | ---------------- | -------------------------------- |
| GET    | `/my/userinfo`        | 获取用户基本信息 | 无                               |
| POST   | `/my/userinfo`        | 更新用户信息     | `{ id, nickname, email }`        |
| POST   | `/my/updatepwd`       | 修改密码         | `{ oldPwd, newPwd }`             |
| POST   | `/my/update/avatar`   | 更新头像         | `{ avatar }` (Base64 Data URI)   |

### 文章分类 — `/my/article`

> 以下接口需在请求头携带 `Authorization: Bearer <token>`。

| 方法   | 路径                          | 说明                     | 请求体 / 说明              |
| ------ | ----------------------------- | ------------------------ | -------------------------- |
| GET    | `/my/article/cates`           | 获取分类列表             | 无                         |
| POST   | `/my/article/addcates`        | 新增文章分类             | `{ name, alias }`          |
| GET    | `/my/article/deletecate/:id`  | 删除文章分类（软删除）   | 路径参数 `id`              |
| GET    | `/my/article/cates/:id`       | 根据 ID 获取分类详情     | 路径参数 `id`              |
| POST   | `/my/article/updatecate`      | 更新文章分类             | `{ id, name, alias }`      |

### 文章管理 — `/my/article`

> 以下接口需在请求头携带 `Authorization: Bearer <token>`。

| 方法   | 路径                  | 说明             | 请求体                                              |
| ------ | --------------------- | ---------------- | --------------------------------------------------- |
| POST   | `/my/article/add`     | 发布新文章       | `multipart/form-data`: `title`, `cate_id`, `content`, `state`, `cover_img`（文件） |
| GET    | `/my/article/list`    | 获取文章列表     | 无                                                   |

## 数据校验规则

### 用户相关

| 字段     | 规则                            |
| -------- | ------------------------------- |
| username | 字符串，字母+数字，1-10 位      |
| password | 字符串，非空白字符，6-12 位     |
| email    | 合法邮箱格式                    |
| avatar   | Base64 Data URI 格式             |

### 文章分类相关

| 字段  | 规则           |
| ----- | -------------- |
| name  | 必填字符串     |
| alias | 必填字母+数字  |

### 文章相关

| 字段    | 规则                          |
| ------- | ----------------------------- |
| title   | 必填字符串                    |
| cate_id | 必填整数，≥1                  |
| content | 必填字符串                    |
| state   | 只能是 `已发布` 或 `草稿`     |

## 配置说明

在 [config.js](config.js) 中可修改全局配置：

| 配置项         | 说明                 | 默认值            |
| -------------- | -------------------- | ----------------- |
| jwtSecretKey   | JWT 加密/解密密钥    | `itheima No1. ^_^` |
| expiresIn      | Token 有效期         | `10h`             |

> ⚠️ **生产环境请务必更换 JWT 密钥。**
