import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import connection from './connect.js';



const app = express();
app.use(express.static('frontend'));
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

app.post('/register', (req, res) => {
    const { login, password, fio, phone, email } = req.body;

    if (!login || !password || !fio || !phone || !email) {
        return res.json({ success: false, error: "Все поля обязательны" });
    }

    const query = `INSERT INTO users (login, password_hash, fio, phone, email) VALUES (?, ?, ?, ?, ?)`;
    connection.query(query, [login, password, fio, phone, email], function (err) {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.json({ success: false, error: "Логин уже используется" });
            }
            return res.json({ success: false, error: "Ошибка базы данных" });
        }
        res.json({ success: true, message: "Регистрация успешна" });
    });
});

app.post('/login', (req, res) => {
    const { login, password } = req.body;

    if (!login || !password) {
        return res.json({ success: false, error: "Логин и пароль обязательны" });
    }

    const query = `SELECT id FROM users WHERE login = ? AND password_hash = ?`;
    connection.query(query, [login, password], (err, results) => {
        if (err) {
            return res.json({ success: false, error: "Ошибка сервера" });
        }
        if (results.length === 0) {
            return res.json({ success: false, error: "Неверный логин или пароль" });
        }
        res.json({ success: true, userId: results[0].id });
    });
});

app.post('/reports', (req, res) => {
    const { userId, carNumber, description } = req.body;

    if (!userId || !carNumber || !description) {
        return res.json({ success: false, error: "Все поля обязательны" });
    }

    const query = `INSERT INTO reports (user_id, car_number, description) VALUES (?, ?, ?)`;
    connection.query(query, [userId, carNumber, description], (err) => {
        if (err) {
            return res.json({ success: false, error: "Не удалось создать заявку" });
        }
        res.json({ success: true, message: "Заявка отправлена" });
    });
});

app.get('/reports/:userId', (req, res) => {
    const userId = req.params.userId;

    const query = `SELECT car_number, description, status, created_at FROM reports WHERE user_id = ? ORDER BY created_at DESC`;
    connection.query(query, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.json({ success: false, error: "Ошибка при получении заявок" });
        }
        res.json({ success: true, data: results });
    });
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});