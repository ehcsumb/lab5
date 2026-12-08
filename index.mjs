import express from 'express';
import mysql from 'mysql2/promise';
import 'dotenv/config';
import fs from 'fs';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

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
        // ca: fs.readFileSync(new URL('ca-certificate.crt', import.meta.url))
        ca: process.env.DB_CERT
    }
});

//routes
app.get('/', (req, res) => {
    res.render('index')
});

app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await conn.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get("/author/new", (req, res) => {

    res.render('newAuthor');
});

app.post('/author/new', async (req, res) => {
    let firstName = req.body.firstName;
    let lastName = req.body.lastName;
    let birthdate = req.body.birthDate;
    let sex = req.body.sex;
    let profession = req.body.profession;
    let country = req.body.country;
    let bio = req.body.bio;
    console.log(req.body);
    // build sql
    let sql = `INSERT INTO q_authors
                (firstName, lastName, dob, sex, profession, country, biography)
                VALUES (?, ?, ?,?,?,?,?)`;
    let params = [firstName, lastName, birthdate, sex, profession, country, bio];
    const [rows] = await conn.query(sql, params);
    // render
    res.render('newAuthor', { 'message': 'Author added' });
})

app.get("/authors", async function (req, res) {
    let sql = `SELECT *
            FROM q_authors
            ORDER BY lastName`;
    const [rows] = await conn.query(sql);
    res.render("authorList", { "authors": rows });
});

app.get("/author/edit", async function (req, res) {
    let authorId = req.query.authorId;
    let sql = `SELECT *, 
                DATE_FORMAT(dob, '%Y-%m-%d') dobISO
                FROM q_authors
                WHERE authorId =  ${authorId}`;
    const [rows] = await conn.query(sql);
    res.render("editAuthor", { "authorInfo": rows });
});



// app.get("/searchByKeyword", async (req, res) => {
//     let userKeyword = req.query.keyword;
//     console.log(userKeyword);
//     let sql = `SELECT authorId, firstName, lastName, quote
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE quote LIKE ?`;
//     let sqlParams = [
//         `%${userKeyword}%`
//     ];
//     const [rows] = await conn.query(sql, sqlParams);
//     res.render('results', {'quotes':rows});
// });

// app.get("/searchByAuthor", async (req, res) => {
//     let authorId = req.query.authorId;
//     console.log(authorId);
//     let sql = `SELECT authorId, firstName, lastName, quote
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE authorId = ?`;
//     let sqlParams = [`${authorId}`];
//     const [rows] = await conn.query(sql, sqlParams);

//     res.render('results', {'quotes':rows});
// });

// app.get("/searchByCategory", async (req, res) => {
//     let category = req.query.category;
//     let sql = `SELECT authorId, firstName, lastName, quote
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE category = ?`;
//     const [rows] = await conn.query(sql, [category]);
//     res.render('results', {'quotes':rows});
// });

// app.get("/searchByLikes", async (req, res) => {
//     // blank boxes mean "no limit" on that end of the range
//     let minLikes = req.query.minLikes;
//     let maxLikes = req.query.maxLikes;
//     let sql = `SELECT authorId, firstName, lastName, quote
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE likes BETWEEN ? AND ?
//                 ORDER BY likes DESC`;
//     const [rows] = await conn.query(sql, [minLikes, maxLikes]);
//     res.render('results', {'quotes':rows});
// });

// api

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT * from q_authors where authorId = ?`;
    const [rows] = await conn.query(sql, [authorId]);
    res.send(rows);
})

app.listen(3000, () => {
    console.log("Express server running")
})

