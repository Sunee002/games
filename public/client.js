const socket = io();
let currentQuestion = null;
let playerName = '';

// Join game
document.getElementById('joinBtn').onclick = () => {
    playerName = document.getElementById('playerName').value.trim();
    if(!playerName) return alert("Enter a name");
    socket.emit('joinGame', playerName);
    document.getElementById('gameArea').style.display = 'block';
    document.getElementById('playerName').style.display = 'none';
    document.getElementById('joinBtn').style.display = 'none';
};

// Update player list
socket.on('updatePlayers', players => {
    const ul = document.getElementById('playerList');
    ul.innerHTML = '';
    players.forEach(name => {
        const li = document.createElement('li');
        li.innerText = name;
        ul.appendChild(li);
    });
});

// Update current turn
socket.on('updateTurn', name => {
    document.getElementById('currentTurn').innerText = name;
    updateButtons();
});

// Show questions (everyone sees)
socket.on('updateQuestions', questions => {
    const area = document.getElementById('questionArea');
    area.innerHTML = '';
    questions.forEach(q => {
        const div = document.createElement('div');
        div.className = 'question-box';
        div.innerHTML = `<strong>${q.playerName}</strong>: ${q.type} - ${q.question}<br><em>Answer: ${q.answer}</em>`;
        area.appendChild(div);
    });
});

// Show question instantly when someone presses Truth/Dare
socket.on('showQuestion', data => {
    const area = document.getElementById('questionArea');
    const div = document.createElement('div');
    div.className = 'question-box';
    div.innerHTML = `<strong>${data.playerName}</strong>: ${data.type} - ${data.question}<br><em>Answer: ...</em>`;
    area.appendChild(div);
});

// Receive question for current player
socket.on('yourQuestion', data => {
    currentQuestion = data;
    document.getElementById('answer').style.display = 'block';
    document.getElementById('submitAnswer').style.display = 'block';
});

// Enable/disable buttons
function updateButtons() {
    const isMyTurn = document.getElementById('currentTurn').innerText === playerName;
    document.getElementById('truthBtn').disabled = !isMyTurn;
    document.getElementById('dareBtn').disabled = !isMyTurn;

    if(!currentQuestion) {
        document.getElementById('answer').style.display = 'none';
        document.getElementById('submitAnswer').style.display = 'none';
    }
}

// Ask Truth/Dare
document.getElementById('truthBtn').onclick = () => socket.emit('askQuestion', 'Truth');
document.getElementById('dareBtn').onclick = () => socket.emit('askQuestion', 'Dare');

// Submit answer
document.getElementById('submitAnswer').onclick = () => {
    const answer = document.getElementById('answer').value.trim();
    if(!answer) return alert("Enter an answer");
    if(!currentQuestion) return alert("No question selected");
    socket.emit('submitAnswer', {...currentQuestion, answer});
    document.getElementById('answer').value = '';
    currentQuestion = null;
    updateButtons();
};
