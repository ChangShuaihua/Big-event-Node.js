// 获取用户基本信息的处理函数

// 导入数据库操作模块
const db = require('../db/index')
// 导入 bcryptjs
const bcrypt = require('bcryptjs')

exports.getUserInfo = (req, res) => {
  // 定义SQL语言
  const sql = 'select id, username, nickname, email, user_pic from ev_users where id=?'
  // 调用db.query()执行SQL语句
  db.query(sql, req.user.id, function (err, results) {
    // 执行SQL语句失败
    if (err) return res.cc(err)
    // 执行SQL语句成功，但是查询到的数据条数不等于1
    if (results.length !== 1) return res.cc('获取用户信息失败！')
    // 把用户信息响应给客户端
    res.send({
      status: 0,
      message: '获取用户信息成功！',
      data: results[0]
    })
  })
}

exports.updateUserInfo = (req, res) => {
  // 只提取允许用户修改的字段，避免 id 等敏感字段被篡改
  const userinfo = {
    nickname: req.body.nickname,
    email: req.body.email
  }
  // 定义待执行SQL语句，id 从 Token 中获取，保证只能修改自己的信息
  const sql = 'update ev_users set ? where id=?'
  db.query(sql, [userinfo, req.user.id], (err, results) => {
    // 执行SQL语句失败
    if (err) return res.cc(err)
    // 执行SQL语句成功，但是影响行数不等于1
    if (results.affectedRows !== 1) return res.cc('更新用户信息失败！')
    // 更新用户信息成功
    res.cc('更新用户信息成功！', 0)
  })
}

exports.updatePassword = (req, res) => {
  //根据id 查询用户是否存在
  const sql = 'select * from ev_users where id=?'
  db.query(sql, req.user.id, (err, results) => {
    if (err) return res.cc(err)
    if (results.length !== 1) return res.cc('用户不存在')
    const compareResult = bcrypt.compareSync(req.body.oldPwd, results[0].password)
    if (!compareResult) return res.cc('原密码错误！')
    // 定义更新用户密码的SQL语句
    const sql = 'update ev_users set password=? where id=?'
    // 对新密码进行bcrypt加密
    const newPwd = bcrypt.hashSync(req.body.newPwd, 10)
    // 执行sql语句,根据id 更新用户密码
    db.query(sql, [newPwd, req.user.id], (err, results) => {
      // 执行SQL语句失败
      if (err) return res.cc(err)
      // 执行SQL语句成功，但是影响行数不等于1
      if (results.affectedRows !== 1) return res.cc('更新密码失败！')
      return res.cc('更新密码成功！', 0)
    })
  })
}

exports.updateAvatar = (req, res) => {
  const sql = 'update ev_users set user_pic=? where id=?'
  db.query(sql, [req.body.avatar, req.user.id], (err, results) => {
    // 执行SQL语句失败
    if (err) return res.cc(err)
    // 执行SQL语句成功，但是影响行数不等于1
    if (results.affectedRows !== 1) return res.cc('更新头像失败！')
    // 更新用户头像成功
    res.cc('更新头像成功！', 0)
  })
}
