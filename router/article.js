// 导入express
const express = require('express')
//创建路由对象
const router = express.Router()

// 导入 multer 用于处理文件上传
const multer = require('multer')
// 配置 multer，指定上传文件的存放路径
const upload = multer({ dest: 'uploads/' })

// 导入文章处理函数
const articleHandler = require('../router_handler/article')
// 导入验证数据的中间件
const expressJoi = require('@escook/express-joi')
// 导入文章的验证模块
const { add_article_schema } = require('../schema/article')

// 发布新文章的路由
// 注意：在当前的路由中，先后使用了两个中间件：
//       先使用 multer 解析表单数据
//       再使用 expressJoi 对解析的表单数据进行验证
router.post('/add', upload.single('cover_img'), expressJoi(add_article_schema), articleHandler.addArtcate)

// 获取文章列表的路由
router.get('/list', articleHandler.getArticles)

module.exports = router