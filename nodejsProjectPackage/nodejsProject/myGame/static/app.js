const express = require('express');
const mysql = require('mysql');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs'); // Encryption tool

const app = express();
const port = 3000;

// SETUP & MIDDLEWARE 
dotenv.config({ path: path.join(__dirname, '.env') });
app.use(express.static(__dirname));           // Serve HTML/CSS/JS files
app.use(express.urlencoded({ extended: false })); // Read HTML Forms
app.use(express.json());                      // Read JSON data

// DATABASE CONNECTION 
const con = mysql.createConnection({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE
});

con.connect((err) => {
    if (err) {
        console.log("Database Error:", err);
    } else {
        console.log("Connected to MySQL Database!");
    }
});

// AUTH LOGIC

// REGISTER (With Encryption) 
app.post('/auth/register', (req, res) => {
    const { name, password } = req.body;

    // Check if user exists
    con.query('SELECT name FROM user WHERE name = ?', [name], async (err, results) => {
        if (err) console.log(err);

        if (results.length > 0) {
            return res.send("That username is already taken");
        }

        // Encrypt Password
        let hashedPassword = await bcrypt.hash(password, 8);

        // Save User
        con.query('INSERT INTO user SET ?', { name: name, password: hashedPassword, score: 0 }, (err, results) => {
            if (err) console.log(err);
            else res.redirect('/loading?user=' + name);
        });
    });
});

//  LOGIN (With Encryption Check) 
app.post('/auth/login', (req, res) => {
    const { name, password } = req.body;

    con.query('SELECT * FROM user WHERE name = ?', [name], async (err, results) => {
        if (!results || results.length === 0) {
            return res.status(401).send("User not found");
        }

        // Compare plain password with encrypted password
        const isMatch = await bcrypt.compare(password, results[0].password);

        if (!isMatch) {
            res.status(401).send("Wrong password");
        } else {
            res.redirect('/loading?user=' + name);
        }
    });
});

// SAVE SCORE 
app.post('/auth/save-score', (req, res) => {
    const { name, score } = req.body;
    // Only update if new score is higher
    const sql = "UPDATE user SET score = ? WHERE name = ? AND score < ?";
    
    con.query(sql, [score, name, score], (err, result) => {
        if (err) console.log(err);
        else res.send("Score Saved");
    });
});

// GET HIGH SCORE 
app.get('/auth/get-score/:name', (req, res) => {
    const name = req.params.name;
    con.query('SELECT score FROM user WHERE name = ?', [name], (err, result) => {
        if (err || result.length === 0) {
            res.json({ score: 0 });
        } else {
            res.json({ score: result[0].score });
        }
    });
});


// PAGE ROUTES

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/game', (req, res) => {
    res.sendFile(path.join(__dirname, 'GamePage.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'LoginPage.html'));
});

app.get('/loading', (req, res) => {
    res.sendFile(path.join(__dirname, 'LoadingPage.html'));
});

app.get('/index', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 404 Handler
app.get('*', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, '404Page.html'));
});


// START SERVER
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});