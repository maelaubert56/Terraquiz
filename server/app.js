const express = require('express');
const app = express();
require('dotenv').config();
const port = process.env.SERVER_PORT;
const cors = require('cors');
const cookieParser = require("cookie-parser")
const db = require('./db');


app.use(cookieParser());

const userRoutes = require('./routes/Users');
const quizRoutes = require('./routes/Quiz');
const categoriesRoute = require('./routes/Categories');

app.use(cors({ origin: process.env.CLIENT_URL, optionsSuccessStatus: 200, credentials: true }));
app.use(express.json({limit: '50mb'}));

app.use('/users', userRoutes);
app.use('/quiz', quizRoutes);
app.use('/categories', categoriesRoute);

app.get("/stats", async (req, res) => {
    // return the number of registered and the number of quizzes answered ( by checking how many are not at 0 progression)
    const response = await db.promise().query('SELECT COUNT(*) FROM users');
    const response2 = await db.promise().query('SELECT COUNT(*) FROM progress WHERE progress_value > 0');
    return res.status(200).json({nb_registered: response[0][0]['COUNT(*)'],
        nb_quizzes_answered: response2[0][0]['COUNT(*)']})
})

async function start() {
    const attempts = 30;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            await db.promise().query('SELECT 1');
            app.listen(port, () => {
                console.log(`Server is running at port:${port}`);
            });
            return;
        } catch (error) {
            if (attempt === attempts) throw error;

            console.warn(`Waiting for MySQL (${attempt}/${attempts}): ${error.code}`);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }
}

start().catch(async error => {
    console.error(`MySQL did not become ready: ${error.code}`);
    process.exitCode = 1;
    await db.promise().end();
});