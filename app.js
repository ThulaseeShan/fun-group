// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
    role: null,
    gameCode: null,
    gameActive: false,
    numGroups: 3,
    students: {}, // { name: { score: 0, id: timestamp } }
    currentStudent: null,
    currentQuestion: null,
    currentQuestionIndex: 0,
    timerInterval: null,
    timeRemaining: 30,
    teacherData: {
        players: [],
        groups: []
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
function generateGameCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function generateCode() {
    state.gameCode = generateGameCode();
    document.getElementById('gameCode').value = state.gameCode;
}

function selectRole(role) {
    state.role = role;
    if (role === 'teacher') {
        switchScreen('teacherScreen');
    } else {
        switchScreen('studentJoinScreen');
    }
}

function backToRole() {
    state.gameActive = false;
    state.gameCode = null;
    state.students = {};
    state.currentStudent = null;
    state.currentQuestion = null;
    stopTimer();
    state.teacherData = { players: [], groups: [] };
    switchScreen('roleScreen');
}

// ============================================
// TIMER FUNCTIONS
// ============================================
function startTimer(timeLimit) {
    // Clear any existing timer
    stopTimer();
    
    state.timeRemaining = timeLimit;
    updateTimerDisplay();
    
    state.timerInterval = setInterval(() => {
        state.timeRemaining--;
        updateTimerDisplay();
        
        // Color change based on time remaining
        const timerDisplay = document.getElementById('timerDisplay');
        if (state.timeRemaining <= 5) {
            timerDisplay.style.color = '#FF4757';
            timerDisplay.style.fontWeight = 'bold';
        } else if (state.timeRemaining <= 10) {
            timerDisplay.style.color = '#FFB348';
        } else {
            timerDisplay.style.color = '#4CAF50';
        }
        
        // Time up!
        if (state.timeRemaining <= 0) {
            stopTimer();
            handleTimeUp();
        }
    }, 1000);
}

function stopTimer() {
    if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
    }
}

function updateTimerDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        timerDisplay.textContent = state.timeRemaining + 's';
    }
}

function handleTimeUp() {
    // Disable all answer buttons
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
    });
    
    // Show "Time's up!" message and auto-advance after 2 seconds
    setTimeout(() => {
        nextQuestion();
    }, 2000);
}

// ============================================
// TEACHER FUNCTIONS
// ============================================
function startGame() {
    const numGroups = parseInt(document.getElementById('numGroups').value);
    
    if (!state.gameCode) {
        alert('Please generate a game code first!');
        return;
    }
    
    if (numGroups < 2 || numGroups > 10) {
        alert('Number of groups must be between 2 and 10');
        return;
    }
    
    state.numGroups = numGroups;
    state.gameActive = true;
    state.students = {};
    state.teacherData = { players: [], groups: [] };
    
    // Hide start game section and show game controls
    document.querySelector('.section:not(#gameControlsSection)').classList.add('hidden');
    document.getElementById('gameControlsSection').classList.remove('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    
    document.getElementById('activeGameCode').textContent = state.gameCode;
    updatePlayersList();
    
    // Simulate live updates (in real app, this would be WebSocket/Firebase)
    simulateLiveUpdates();
}

function updatePlayersList() {
    const playersList = document.getElementById('playersList');
    playersList.innerHTML = '';
    
    const players = Object.entries(state.students).map(([name, data]) => ({
        name,
        ...data
    }));
    
    document.getElementById('playerCount').textContent = players.length;
    
    if (players.length === 0) {
        playersList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">Waiting for players to join...</p>';
        return;
    }
    
    players.forEach(player => {
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.innerHTML = `
            <span class="player-name">${escapeHtml(player.name)}</span>
            <span class="player-score">${player.score}</span>
        `;
        playersList.appendChild(playerItem);
    });
}

function simulateLiveUpdates() {
    // In a real app, this would be driven by actual quiz responses
    // For demo, we'll add some sample student scores
    if (Object.keys(state.students).length > 0) {
        const studentNames = Object.keys(state.students);
        studentNames.forEach(name => {
            if (Math.random() > 0.7) {
                state.students[name].score += Math.floor(Math.random() * 30) + 10;
                updatePlayersList();
            }
        });
    }
}

function endGame() {
    if (Object.keys(state.students).length === 0) {
        alert('No students joined the game!');
        return;
    }
    
    state.gameActive = false;
    createGroups();
    displayResults();
}

function cancelGame() {
    if (confirm('Are you sure you want to cancel this game?')) {
        state.gameActive = false;
        state.gameCode = null;
        state.students = {};
        backToRole();
    }
}

function newGame() {
    state.gameActive = false;
    state.gameCode = null;
    state.students = {};
    state.teacherData = { players: [], groups: [] };
    document.getElementById('gameCode').value = '';
    document.getElementById('numGroups').value = 3;
    
    document.querySelector('.section:first-of-type').classList.remove('hidden');
    document.getElementById('gameControlsSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
}

// ============================================
// GROUPING ALGORITHM
// ============================================
function createGroups() {
    const students = Object.entries(state.students).map(([name, data]) => ({
        name,
        score: data.score
    }));
    
    // Sort by score descending
    students.sort((a, b) => b.score - a.score);
    
    // Create groups with balanced distribution
    const groups = Array(state.numGroups).fill(null).map(() => []);
    
    // Distribute students in a snake pattern for balanced groups
    students.forEach((student, index) => {
        const groupIndex = index % state.numGroups;
        groups[groupIndex].push(student);
    });
    
    // Sort each group by score descending (within groups)
    groups.forEach(group => {
        group.sort((a, b) => b.score - a.score);
    });
    
    state.teacherData.players = students;
    state.teacherData.groups = groups;
}

function displayResults() {
    document.getElementById('gameControlsSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.remove('hidden');
    
    const resultsContent = document.getElementById('resultsContent');
    resultsContent.innerHTML = '';
    
    const groupColors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];
    
    state.teacherData.groups.forEach((group, index) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'group-card';
        groupDiv.style.background = `linear-gradient(135deg, ${groupColors[index % groupColors.length]} 0%, ${groupColors[(index + 1) % groupColors.length]} 100%)`;
        
        const totalScore = group.reduce((sum, student) => sum + student.score, 0);
        const avgScore = Math.round(totalScore / group.length);
        
        let membersHtml = group.map(student => `
            <li>
                <span>${escapeHtml(student.name)}</span>
                <span class="group-score">${student.score} pts</span>
            </li>
        `).join('');
        
        groupDiv.innerHTML = `
            <h3>Group ${index + 1}</h3>
            <p style="margin-bottom: 15px; font-size: 14px; opacity: 0.9;">Average Score: ${avgScore}</p>
            <ul>
                ${membersHtml}
            </ul>
        `;
        
        resultsContent.appendChild(groupDiv);
    });
}

function downloadReport() {
    let reportText = `GAME REPORT\n`;
    reportText += `Generated: ${new Date().toLocaleString()}\n`;
    reportText += `Game Code: ${state.gameCode}\n`;
    reportText += `Total Players: ${state.teacherData.players.length}\n`;
    reportText += `Number of Groups: ${state.numGroups}\n\n`;
    
    reportText += `ALL PLAYERS (Ranked by Score):\n`;
    reportText += `${'Name'.padEnd(30)} Score\n`;
    reportText += '-'.repeat(40) + '\n';
    state.teacherData.players.forEach(player => {
        reportText += `${escapeHtml(player.name).padEnd(30)} ${player.score}\n`;
    });
    
    reportText += `\n\nGROUPS:\n`;
    reportText += '='.repeat(40) + '\n';
    state.teacherData.groups.forEach((group, index) => {
        const totalScore = group.reduce((sum, student) => sum + student.score, 0);
        const avgScore = Math.round(totalScore / group.length);
        reportText += `\nGroup ${index + 1} (Average Score: ${avgScore})\n`;
        reportText += '-'.repeat(40) + '\n';
        group.forEach(student => {
            reportText += `${escapeHtml(student.name).padEnd(30)} ${student.score}\n`;
        });
    });
    
    // Create download link
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(reportText));
    element.setAttribute('download', `game-report-${state.gameCode}-${Date.now()}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// ============================================
// STUDENT FUNCTIONS
// ============================================
function joinGame() {
    const studentName = document.getElementById('studentName').value.trim();
    const joinCode = document.getElementById('joinCode').value.trim().toUpperCase();
    const errorDiv = document.getElementById('joinError');
    
    errorDiv.classList.remove('show');
    
    if (!studentName) {
        showError('Please enter your name');
        return;
    }
    
    if (!joinCode) {
        showError('Please enter the game code');
        return;
    }
    
    // In a real app, this would verify against teacher's code
    // For demo, we'll accept any code
    if (joinCode.length !== 6) {
        showError('Game code must be 6 characters');
        return;
    }
    
    // Simulate server validation
    const isValidCode = /^[A-Z0-9]{6}$/.test(joinCode);
    if (!isValidCode) {
        showError('Invalid game code format');
        return;
    }
    
    // Add student to state
    state.currentStudent = {
        name: studentName,
        code: joinCode,
        score: 0
    };
    
    // For demo: add to teacher's student list if code matches simulation
    if (joinCode === 'DEMO01' || Math.random() > 0.5) {
        state.students[studentName] = {
            score: 0,
            id: Date.now()
        };
    }
    
    switchScreen('quizScreen');
    displayStudentQuiz();
}

function showError(message) {
    const errorDiv = document.getElementById('joinError');
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}

function displayStudentQuiz() {
    document.getElementById('studentNameDisplay').textContent = state.currentStudent.name;
    const quizContent = document.getElementById('quizContent');
    
    quizContent.innerHTML = `
        <div class="question-display">
            <p class="question-number">Waiting for the quiz to start...</p>
            <p style="color: #999; margin: 20px 0;">Your teacher will control when the quiz begins.</p>
            <div style="margin-top: 30px; font-size: 48px;">⏳</div>
        </div>
    `;
}

function nextQuestion() {
    stopTimer();
    
    // Get questions
    const questions = getRandomQuestions(5); // Get 5 questions for demo
    
    if (!questions || questions.length === 0) {
        showStudentResults();
        return;
    }
    
    if (state.currentQuestionIndex >= questions.length) {
        showStudentResults();
        return;
    }
    
    state.currentQuestion = {
        ...questions[state.currentQuestionIndex],
        number: state.currentQuestionIndex + 1
    };
    
    showQuestion(state.currentQuestion);
    
    // Start timer for this question
    const timeLimit = getQuestionTimeLimit(state.currentQuestion);
    startTimer(timeLimit);
    
    state.currentQuestionIndex++;
}

function showQuestion(question) {
    const quizContent = document.getElementById('quizContent');
    
    const answersHtml = question.answers.map((answer, index) => {
        const btnClass = ['btn-a', 'btn-b', 'btn-c', 'btn-d'][index];
        return `
            <button class="answer-btn ${btnClass}" onclick="answerQuestion(${index}, ${question.correct}, '${escapeHtml(answer)}')">
                ${String.fromCharCode(65 + index)}. ${escapeHtml(answer)}
            </button>
        `;
    }).join('');
    
    quizContent.innerHTML = `
        <div class="question-display">
            <p class="question-number">Question ${question.number}</p>
            <p class="question-text">${escapeHtml(question.text)}</p>
            <div class="answer-buttons">
                ${answersHtml}
            </div>
        </div>
    `;
}

function answerQuestion(answerIndex, correctIndex, answerText) {
    stopTimer();
    
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach(btn => btn.disabled = true);
    
    // Check if answer is correct
    const isCorrect = answerIndex === correctIndex;
    
    if (isCorrect) {
        // Award points based on time remaining
        const points = Math.max(10, Math.round(state.timeRemaining * 2));
        state.currentStudent.score += points;
        
        // Highlight correct answer in green
        buttons[correctIndex].style.backgroundColor = '#4CAF50';
        buttons[correctIndex].style.boxShadow = '0 0 20px rgba(76, 175, 80, 0.8)';
    } else {
        // Highlight wrong answer in red and correct answer in green
        buttons[answerIndex].style.backgroundColor = '#F44336';
        buttons[correctIndex].style.backgroundColor = '#4CAF50';
    }
    
    // Auto-advance to next question after 2 seconds
    setTimeout(() => {
        nextQuestion();
    }, 2000);
}

function leaveGame() {
    if (confirm('Are you sure you want to leave the game?')) {
        stopTimer();
        state.currentStudent = null;
        backToRole();
    }
}

function showStudentResults() {
    stopTimer();
    document.getElementById('studentResultName').textContent = state.currentStudent.name;
    document.getElementById('studentResultScore').textContent = state.currentStudent.score;
    
    // Update teacher's student list with final score
    if (state.students[state.currentStudent.name]) {
        state.students[state.currentStudent.name].score = state.currentStudent.score;
    }
    
    switchScreen('studentResultsScreen');
}

// ============================================
// SECURITY & UTILITY
// ============================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// SAMPLE DATA FOR TESTING
// ============================================
function loadSampleData() {
    state.gameCode = 'DEMO01';
    state.gameActive = true;
    state.numGroups = 3;
    
    state.students = {
        'Alice': { score: 90, id: 1 },
        'Bob': { score: 75, id: 2 },
        'Charlie': { score: 85, id: 3 },
        'Diana': { score: 70, id: 4 },
        'Eve': { score: 95, id: 5 },
        'Frank': { score: 65, id: 6 }
    };
    
    createGroups();
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Generate initial code
    generateCode();
    
    // Optional: Load sample data for testing
    // loadSampleData();
});

// ============================================
// EXPORT FUNCTIONALITY (for future enhancement)
// ============================================
function exportGameState() {
    const data = {
        timestamp: new Date().toISOString(),
        gameCode: state.gameCode,
        players: state.teacherData.players,
        groups: state.teacherData.groups
    };
    return JSON.stringify(data, null, 2);
}
