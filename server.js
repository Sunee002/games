const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

// Game state
let players = []; // {id, name}
let currentTurnIndex = 0;
let questions = [];

const truths = [
"What's your biggest fear?", "What's your secret talent?", "What's the most embarrassing thing you've done?",
"Who do you have a crush on?", "What's a guilty pleasure?", "Have you ever lied to your best friend?",
"What's your weirdest habit?", "What's your childhood dream?", "Have you ever cheated?", "What's a secret you never told anyone?",
"What's your most awkward moment?", "Who is your celebrity crush?", "What's a bad habit?", "What's your biggest regret?",
"What's the last lie you told?", "Have you ever been caught sneaking out?", "What's your weirdest dream?", "What's something you're proud of?",
"What's your favorite memory?", "What's a silly fear?"
];

const dares = [
"Do 10 pushups.", "Sing a song loudly.", "Do a funny dance.", "Imitate a celebrity.", "Speak in an accent for 1 minute.",
"Post a funny selfie.", "Do 5 jumping jacks.", "Tell a joke.", "Act like a cat.", "Do a silly walk.",
"Try to touch your toes with one hand.", "Eat something unusual.", "Do a tongue twister 3 times.", "Pretend to be a news reporter.",
"Do a handstand.", "Talk without using 'I' for 1 minute.", "Make a funny face.", "Send a funny text to a friend.",
"Draw a silly picture.", "Wear socks on your hands."
];

function getCurrentPlayer() {
    return players[currentTurnIndex];
}

function nextTurn() {
    if(players.length === 0) return;
    currentTurnIndex = (currentTurnIndex + 1) % players.length;
    io.emit('updateTurn', getCurrentPlayer().name);
}

io.on('connection', socket => {
    console.log('User connected:', socket.id);

    socket.on('joinGame', name => {
        players.push({id: socket.id, name});
        io.emit('updatePlayers', players.map(p => p.name));

        // First player gets turn
        if(players.length === 1) io.emit('updateTurn', name);

        // Send existing questions to new player
        socket.emit('updateQuestions', questions);
    });

    socket.on('askQuestion', type => {
        const player = players.find(p => p.id === socket.id);
        if(!player || getCurrentPlayer().id !== socket.id) return; // Not your turn

        const questionArray = type === 'Truth' ? truths : dares;
        const question = questionArray[Math.floor(Math.random() * questionArray.length)];
        socket.emit('yourQuestion', {type, question});
        io.emit('showQuestion', {playerName: player.name, type, question});
    });

    socket.on('submitAnswer', data => {
        const player = players.find(p => p.id === socket.id);
        if(!player || getCurrentPlayer().id !== socket.id) return;

        questions.push({
            playerName: player.name,
            type: data.type,
            question: data.question,
            answer: data.answer
        });

        io.emit('updateQuestions', questions);
        nextTurn();
    });

    socket.on('disconnect', () => {
        players = players.filter(p => p.id !== socket.id);
        if(currentTurnIndex >= players.length) currentTurnIndex = 0;

        if(players.length > 0){
            io.emit('updatePlayers', players.map(p => p.name));
            io.emit('updateTurn', getCurrentPlayer().name);
        } else {
            questions = [];
        }
        console.log('User disconnected:', socket.id);
    });
});

http.listen(PORT, () => console.log(`Server running on port ${PORT}`));
