require("dotenv").config()
const mysql=require("mysql/promise")
const pool=mysql.createpool({
    host: process.env.DB_HOST,
    user:process.env/DB_USER,
    password:process.env.DB_PASSWORD,
    database:process.env.DB_NAME,
    decimalNumbers:true

})
module.exports=pool