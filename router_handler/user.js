/**
* 在这里定义和用户相关的路由处理函数，供 /router/user.js 模块进行调用
*/
// 导入数据库操作模块
const db = require('../db/index')

// 用这个包来生成 Token 字符串
const jwt = require('jsonwebtoken')
// 导入全局的配置文件
const config = require('../config')
// 导入 bcryptjs
const bcrypt = require('bcryptjs')

//注册用户的处理函数
exports.regUser = (req, res) => {
  // 接收表单数据
  const userinfo = req.body
  // // 判断数据是否合法
  // if (!userinfo.username || !userinfo.password) {
  //   return res.cc('用户名或密码不能为空！')
  // }
  // 定义SQL语句
  const sql = 'select * from ev_users where username=?'
  // 判断用户是否存在
  db.query(sql, [userinfo.username], function (err, results) {
    if (err) {
      return res.cc(err)
    }
    //用户名被占用
    if (results.length > 0) {
      return res.cc('用户名被占用，请更换其他用户名！')
    }

    // 用户名可用,对用户密码进行加密
    userinfo.password = bcrypt.hashSync(userinfo.password, 10)
    // 定义插入用户的sql语句
    const sql = 'insert into ev_users set ?'
    // 调用db.query()执行SQL语句,插入新用户
    db.query(sql, { username: userinfo.username, password: userinfo.password }, function (err, results) {
      if (err) {
        return res.cc(err)
      }
      if (results.affectedRows !== 1) {
        return res.cc('注册用户失败，请稍后再试！')
      }
      // 注册成功
      res.send({ status: 0, message: '注册成功！' })
    })
  })
}

//登录的处理函数
exports.login = (req, res) => {
  // 接收表单数据
  const userinfo = req.body
  // 定义SQL语句
  const sql = 'select * from ev_users where username=?'
  // 执行SQL语句
  db.query(sql, userinfo.username, function (err, results) {
    if (err) {
      return res.cc(err)
    }
    if (results.length !== 1) {
      return res.cc('登录失败！')
    }
    // 判断密码是否正确
    const compareResult = bcrypt.compareSync(userinfo.password, results[0].password)
    if (!compareResult) {
      return res.cc('登录失败！')
    }
    // TODO：登录成功，生成 Token 字符串
    // 核心注意点：在生成 Token 字符串的时候，一定要剔除 **密码** 和 **头像** 的值
    const user = { ...results[0], password: '', user_pic: '' }
    // 生成 Token 字符串
    const tokenStr = jwt.sign(user, config.jwtSecretKey, { expiresIn: config.expiresIn })
    // console.log(tokenStr)
    res.send({
      status: 0,
      message: '登录成功！',
      // 为了方便客户端使用 Token，在服务器端直接拼接上 Bearer 的前缀
      token: 'Bearer ' + tokenStr
    })
  })
}
