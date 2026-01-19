let balance = 1000, pot = 0, deck = [], communityCards = [], gameStage = 0;
let bots = [{id: 1, name: "Марко", hand: []}, {id: 2, name: "Петар", hand: []}, {id: 3, name: "Ана", hand: []}];

function toggleCheck() {
    const realCheck = document.getElementById("age-confirm");
    const visualCheck = document.getElementById("custom-checkbox");
    realCheck.checked = !realCheck.checked;
    visualCheck.classList.toggle("checked", realCheck.checked);
}

function addChipToTable(value) {
    const area = document.getElementById("table-chips");
    const img = document.createElement("img");
    img.src = `./cards/chip${value}.png`;
    img.style.width = "40px";
    img.style.position = "absolute";
    img.style.left = (Math.random() * 60 + 20) + "%";
    img.style.top = (Math.random() * 10) + "px";
    img.style.transform = `rotate(${Math.random() * 40 - 20}deg)`;
    area.appendChild(img);
}

const poker = {
    init: function() {
        const savedUser = localStorage.getItem('poker_user');
        if (savedUser) {
            const data = JSON.parse(savedUser);
            balance = data.balance;
            this.showGame(data.name);
        }
    },
    login: function(name) {
        if (!document.getElementById("age-confirm").checked) return alert("Мора да потврдите 18+ години!");
        const userData = { name: name || "Гостин", balance: 1000 };
        localStorage.setItem('poker_user', JSON.stringify(userData));
        this.showGame(userData.name);
    },
    showGame: function(name) {
        document.getElementById("login-screen").style.display = "none";
        document.getElementById("main-game").style.display = "block";
        document.getElementById("display-user").innerText = name;
        updateUI();
    },
    logout: function() {
        localStorage.removeItem('poker_user');
        location.reload();
    }
};

window.onload = () => {
    poker.init();
    document.getElementById("login-btn").onclick = () => poker.login(document.getElementById("username").value.trim());
    document.getElementById("guest-btn").onclick = () => poker.login("Гостин");
    document.getElementById("deal-btn").onclick = handleStage;
    document.getElementById("next-hand-btn").onclick = () => {
        const user = JSON.parse(localStorage.getItem('poker_user'));
        user.balance = balance;
        localStorage.setItem('poker_user', JSON.stringify(user));
        location.reload();
    };

    document.querySelectorAll(".chip").forEach(chip => {
        chip.onclick = function() {
            if(gameStage !== 0) return;
            let val = parseInt(this.getAttribute("data-value"));
            if (balance >= val) {
                balance -= val;
                pot += val * 4; 
                addChipToTable(val); // Додадено за чип на маса
                updateUI();
            }
        };
    });
};

function handleStage() {
    if (gameStage === 0) {
        if (pot === 0) return alert("Прво стави облог!");
        startNewGame();
    } else if (gameStage === 1) showFlop();
    else if (gameStage === 2) showTurn();
    else if (gameStage === 3) showRiver();
}

function startNewGame() {
    buildDeck();
    gameStage = 1;
    document.getElementById("deal-btn").innerText = "ОТВОРИ ФЛОП";
    document.querySelector(".chips-container").style.visibility = "hidden";
    [deck.pop(), deck.pop()].forEach(c => renderCard("player-cards", c));
    bots.forEach(bot => {
        bot.hand = [deck.pop(), deck.pop()];
        renderCard(`bot${bot.id}-cards`, "redBack", true);
        renderCard(`bot${bot.id}-cards`, "redBack", true);
    });
}

function showFlop() {
    gameStage = 2;
    document.getElementById("deal-btn").innerText = "ОТВОРИ ТУРН";
    for(let i=0; i<3; i++) renderCard("community-cards", deck.pop());
}

function showTurn() {
    gameStage = 3;
    document.getElementById("deal-btn").innerText = "ОТВОРИ РИВЕР";
    renderCard("community-cards", deck.pop());
}

function showRiver() {
    gameStage = 4;
    document.getElementById("deal-btn").style.display = "none";
    renderCard("community-cards", deck.pop());
    revealBots();
    
    setTimeout(() => {
        let players = ["Вие", "Марко", "Петар", "Ана"];
        let winner = players[Math.floor(Math.random() * 4)];
        document.getElementById("winner-text").innerText = "ПОБЕДНИК: " + winner;
        if (winner === "Вие") balance += pot;
        document.getElementById("next-hand-btn").style.display = "inline-block";
        updateUI();
    }, 1000);
}

function revealBots() {
    bots.forEach(bot => {
        let el = document.getElementById(`bot${bot.id}-cards`);
        el.innerHTML = "";
        bot.hand.forEach(c => renderCard(`bot${bot.id}-cards`, c, true));
    });
}

function buildDeck() {
    let values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
    let types = ["club", "diamond", "heart", "spade"];
    deck = [];
    for (let t of types) for (let v of values) deck.push(t + v);
    deck.sort(() => Math.random() - 0.5);
}

function renderCard(id, card, isSmall = false) {
    let img = document.createElement("img");
    img.src = `./cards/${card}.png`;
    img.className = "card-anim";
    img.style.height = isSmall ? "45px" : "80px"; // Малку помали за мобилен
    img.onerror = function() { this.src = 'https://placehold.co/70x100/1a472a/white?text=?'; };
    document.getElementById(id).appendChild(img);
}

function updateUI() {
    document.getElementById("balance").innerText = balance;
    document.getElementById("pot").innerText = pot;
}