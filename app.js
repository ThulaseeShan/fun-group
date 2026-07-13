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
    state.teacherData = { players: [], groups: [] };
    switchScreen('roleScreen');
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

function showQuestion(question) {
    const quizContent = document.getElementById('quizContent');
    
    const answersHtml = question.answers.map((answer, index) => {
        const btnClass = ['btn-a', 'btn-b', 'btn-c', 'btn-d'][index];
        return `
            <button class="answer-btn ${btnClass}" onclick="answerQuestion(${index}, '${escapeHtml(answer)}')">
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

function answerQuestion(answerIndex, answerText) {
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach((btn, index) => {
        if (index === answerIndex) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });
    
    // Simulate answer submission
    setTimeout(() => {
        state.currentStudent.score += Math.floor(Math.random() * 20) + 10;
    }, 500);
}

function leaveGame() {
    if (confirm('Are you sure you want to leave the game?')) {
        state.currentStudent = null;
        backToRole();
    }
}

function showStudentResults(group) {
    document.getElementById('studentResultName').textContent = state.currentStudent.name;
    document.getElementById('studentResultScore').textContent = state.currentStudent.score;
    
    if (group) {
        const groupDisplay = document.getElementById('groupDisplay');
        groupDisplay.classList.remove('hidden');
        document.getElementById('studentGroupName').textContent = group.name;
        
        const membersHtml = group.members.map(member => `
            <div class="group-member">${escapeHtml(member)}</div>
        `).join('');
        
        document.getElementById('groupMembers').innerHTML = `
            <p style="margin-top: 15px; font-weight: 600;">Your Group Members:</p>
            ${membersHtml}
        `;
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
