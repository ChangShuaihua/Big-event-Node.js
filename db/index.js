// 导入mysql 模块
const mysql = require('mysql2');

// 创建数据库连接对象
const db = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: '040929',
  database: 'my_db_01'
});

module.exports = db;