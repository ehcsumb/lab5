import express from 'express';
import mysql from 'mysql2/promise';
import 'dotenv/config';
import fs from 'fs';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const conn = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PW,
    database: process.env.DB_DB,
    connectionLimit: 10,
    waitForConnections: true,
    connectTimeout: 10000,
    ssl: {
        ca: fs.readFileSync(new URL('../ca-certificate.crt', import.meta.url))
    }
});

//routes
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName
                FROM q_authors
                ORDER BY lastName`;
    const [rows] = await conn.query(sql);
   res.render('index', {'authors':rows})
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.get("/searchByKeyword", async (req, res) => {
    let userKeyword = req.query.keyword;
    console.log(userKeyword);
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?`;
    let sqlParams = [
        `%${userKeyword}%`
    ];
    const [rows] = await conn.query(sql, sqlParams);
    res.render('results', {'quotes':rows});
});

app.get("/searchByAuthor", async (req, res) => {
    let authorId = req.query.authorId;
    console.log(authorId);
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [`${authorId}`];
    const [rows] = await conn.query(sql, sqlParams);
    
    res.render('results', {'quotes':rows});
});

// api

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT * from q_authors where authorId = ?`;
    const [rows] = await conn.query(sql, [authorId]);
    res.send(rows);
})

app.listen(3000, ()=>{
    console.log("Express server running")
})

