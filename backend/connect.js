import mysql from "mysql2";

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "5101540686Djdf?",
    database: "narusheniyam_net"
});

connection.connect(function (err) {
    if (err) {
        return console.error("Ошибкa:" + err.message);
    }
    else {
        console.log("Подключение к серверу MySQL успешно установлено");
    }
});

export default connection;