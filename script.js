const avtForm = document.getElementById("avt");
const avtLoginInp = document.getElementById("avtLoginInp");
const avtPasswordInp = document.getElementById("avtPasswordInp");
const entranceBtn = document.getElementById("entranceBtn");
const offerToRegBtn = document.getElementById("offerToRegBtn");

const regForm = document.getElementById("reg");
const regLoginInp = document.getElementById("regLoginInp");
const regPasswordInp = document.getElementById("regPasswordInp");
const fioInp = document.getElementById("fioInp");
const telInp = document.getElementById("telInp");
const emailInp = document.getElementById("emailInp");
const regBtn = document.getElementById("regBtn");

const personalAccount = document.getElementById("personalAccount");
const carNumberInp = document.getElementById("carNumber");
const applicationsContainer = document.getElementById("applications");
const applicationBtn = document.getElementById("applicationBtn");
const textAplication = document.getElementById("textAplication");

let currentUserId = null;

entranceBtn.addEventListener("click", (e) => {
    e.preventDefault();
    authorization();
});

offerToRegBtn.addEventListener("click", (e) => {
    e.preventDefault();
    openRegForm();
});

regBtn.addEventListener("click", (e) => {
    e.preventDefault();
    registration();
});

applicationBtn.addEventListener("click", (e) => {
    e.preventDefault();
    createApplication();
});



async function registration() {
    const login = regLoginInp.value.trim();
    const password = regPasswordInp.value.trim();
    const fio = fioInp.value.trim();
    const phone = telInp.value.trim();
    const email = emailInp.value.trim();

    if (!login || !password || !fio || !phone || !email) {
        alert("Все поля должны быть заполнены");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login, password, fio, phone, email })
        });

        const result = await response.json();

        if (result.success) {
            alert("Регистрация успешна!");
            openAvtForm();

            regLoginInp.value = "";
            regPasswordInp.value = "";
            fioInp.value = "";
            telInp.value = "";
            emailInp.value = "";
        } else {
            alert(result.error || "Ошибка регистрации");
        }
    } 
    catch (err) {
        console.error(err);
        alert("Не удаётся подключиться к серверу.");
    }
}

async function authorization() {
    const login = avtLoginInp.value.trim();
    const password = avtPasswordInp.value.trim();

    if (!login || !password) {
        alert("Введите логин и пароль");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login, password })
        });

        const result = await response.json();

        if (result.success) {
            currentUserId = result.userId;
            entrance();
            loadApplications();
        } else {
            alert(result.error || "Неверный логин или пароль");
        }
    } catch (err) {
        console.error(err);
        alert("Не удаётся подключиться к серверу.");
    }
}

async function createApplication() {
    const carNumber = carNumberInp.value.trim();
    const description = textAplication.value.trim();

    if (!carNumber || !description) {
        alert("Пожалуйста, заполните номер машины и описание нарушения");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/reports", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: currentUserId, carNumber, description })
        });

        const result = await response.json();

        if (result.success) {
            carNumberInp.value = "";
            textAplication.value = "";
            loadApplications();
        } else {
            alert(result.error || "Не удалось отправить заявку");
        }
    } catch (err) {
        console.error(err);
        alert("Ошибка подключения к серверу");
    }
}

async function loadApplications() {
    if (!currentUserId) return;

    try {
        const response = await fetch(`http://localhost:3000/reports/${currentUserId}`);
        const result = await response.json();

        if (result.success) {
            renderApplications(result.data || result.results || []);
        } else {
            applicationsContainer.innerHTML = `<p>${result.error || "Не удалось загрузить заявки."}</p>`;
        }
    } catch (err) {
        console.error("Ошибка загрузки заявок:", err);
        applicationsContainer.innerHTML = "<p>Ошибка подключения.</p>";
    }
}


function renderApplications(applications) {
    applicationsContainer.innerHTML = "";
    if (applications.length === 0) {
        applicationsContainer.innerHTML = "<p>У вас нет заявок.</p>";
        return;
    }
    applications.forEach(app => {
        const appElement = document.createElement("div");
        appElement.className = "applicationItem";
        appElement.innerHTML = `
            <strong>Номер автомобиля:</strong>
            <span>${app.car_number}</span><br>
            <strong>Описание нарушения:</strong><br>
            <p>${app.description}</p><br>
            <p>Статус: ${app.status}</p><br>
        `;
        applicationsContainer.appendChild(appElement);
    });
}


function openRegForm() {
    avtForm.style.display = "none";
    regForm.style.display = "flex";
}

function openAvtForm() {
    regForm.style.display = "none";
    avtForm.style.display = "flex";
}

function entrance() {
    avtForm.style.display = "none";
    regForm.style.display = "none";
    personalAccount.style.display = "flex";
}