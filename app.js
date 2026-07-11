// 导入Express模块
const express = require('express');
const cors = require('cors');

// 创建Express的服务实例
const app = express();
const joi = require('joi');
// 导入配置文件
const config = require('./config');
// 解析Token中间件
const expressJWT = require('express-jwt');

// 配置中间件
app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static('./uploads'))
// 全局响应封装中间件（必须在其他中间件之前，确保 res.cc 始终可用）
app.use(function (req, res, next) {
  // status =0 为 成功;status =1 为 失败 默认status设置为1
  res.cc = function (err, status = 1) {
    res.send({
      status,
      message: err instanceof Error ? err.message : err
    })
  }
  next()
})

// 使用 .unless({ path: [/^\/api\//] }) 指定哪些接口不需要进行 Token 的身份认证
app.use(
  expressJWT({
    secret: config.jwtSecretKey,
  }).unless({
    path: [/^\/api\//]
  })
);

// 导入并注册用户路由模块
const userRouter = require('./router/user');
app.use('/api', userRouter);

// 导入并使用用户信息路由模块
const userinfoRouter = require('./router/userinfo');
app.use('/my', userinfoRouter);

// 导入并使用文章分类路由模块
const artCateRouter = require('./router/artcate');
app.use('/my/article', artCateRouter);

// 导入并使用文章路由
const articleRouter = require('./router/article');
app.use('/my/article', articleRouter);

// 定义错误级别中间件
app.use(function (err, req, res, next) {
  // 数据验证失败
  if (err instanceof joi.ValidationError) return res.cc(err);
  // 捕获身份认证失败的错误
  if (err.name === 'UnauthorizedError') return res.cc('身份认证失败！');
  // 未知错误
  res.cc(err);
})

// 调用app.listen()方法启动服务
app.listen(3007, () => {
  console.log('Server is running at http://127.0.0.1:3007');
});