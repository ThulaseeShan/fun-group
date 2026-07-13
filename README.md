# Fun Group Quiz 🎓

A dynamic, teacher-controlled quiz application designed for classrooms. Teachers generate game codes and monitor student participation, while students join and compete in real-time quizzes. After each session, students are automatically grouped based on their scores to create balanced teams with mixed abilities.

**Live Demo:** Deploy to GitHub Pages following the instructions below.

---

## 📋 Table of Contents

- [Features](#features)
- [Quick Start](#quick-start)
- [Deployment](#deployment)
- [How to Use](#how-to-use)
- [Customization](#customization)
- [Architecture](#architecture)
- [Future Enhancements](#future-enhancements)

---

## ✨ Features

### 👨‍🏫 Teacher Dashboard
- **Generate Unique Game Codes**: One-click code generation for each quiz session (6-character alphanumeric)
- **Configure Groups**: Set the number of groups (2-10) for automatic balancing
- **Real-time Player Monitoring**: Live view of joining students and their current scores
- **Game Management**: Start, monitor, and end game sessions with ease
- **Instant Grouping**: Automatic balanced group creation based on performance
- **Download Reports**: Export detailed text reports with:
  - All players ranked by score
  - Group compositions and assignments
  - Average group scores
  - Session metadata (game code, timestamp, player count)

### 👨‍🎓 Student Interface
- **Simple Join Screen**: Enter name and game code to participate
- **Kahoot-Style Quiz UI**: Colorful, engaging interface with 4 multiple-choice options
- **Real-time Timer**: Countdown timer for each question with:
  - Configurable time per question (default: 30 seconds)
  - Visual color indicators (green → yellow → red as time runs out)
  - Automatic question advancement on timeout
- **Live Score Display**: See your score after each question
- **Final Results & Grouping**: View your final score and group assignment

### 🎯 Smart Grouping Algorithm
The algorithm ensures **balanced, mixed-ability groups**:

1. **Sort** all students by score (highest to lowest)
2. **Distribute** in round-robin fashion across all groups
3. **Result**: Each group has strong, medium, and weak performers

**Example:** 6 students with scores [95, 90, 85, 75, 70, 65] into 3 groups:
- **Group 1**: 95, 75 (avg: 85)
- **Group 2**: 90, 70 (avg: 80)
- **Group 3**: 85, 65 (avg: 75)

### ⏱️ Timer System
- **Default 30 seconds** per question, customizable per question
- **Color-coded feedback**:
  - Green: 10+ seconds remaining
  - Yellow: 5-10 seconds remaining
  - Red: Less than 5 seconds
- **Auto-advance**: Questions automatically progress when timer expires
- **Score Multiplier**: Faster correct answers award more points
- **Per-Question Configuration**: Set different time limits for different difficulty levels

### 📊 Dynamic Reporting
- **Instant Generation**: Create reports on demand
- **Rich Details**:
  - Timestamp and game session info
  - All players ranked by performance
  - Detailed group rosters with individual scores
  - Group averages for comparison
- **Text Format**: Easy to copy/paste or import to spreadsheets

---

## 🚀 Quick Start

### 1. Clone or Create Repository
```bash
git clone https://github.com/ThulaseeShan/fun-group.git
cd fun-group
```

### 2. Deploy to GitHub Pages

#### Option A: Using GitHub Actions (Automatic)
Simply push to your repository. The included workflow will automatically publish to GitHub Pages.

#### Option B: Manual GitHub Pages Setup
1. Go to repository **Settings → Pages**
2. Select **Deploy from a branch**
3. Choose **main** branch and **/root** (or **/docs**) directory
4. Click **Save**
5. Your site will be available at: `https://ThulaseeShan.github.io/fun-group`

### 3. Access the Application
Open your browser and navigate to:
```
https://ThulaseeShan.github.io/fun-group
```

---

## 📖 How to Use

### For Teachers 👨‍🏫

1. **Open the app** → Click "Teacher"
2. **Generate Code** → Click "Generate Code" button (auto-generates unique code)
3. **Set Group Count** → Enter desired number of groups (2-10)
4. **Start Game** → Click "Start Game"
5. **Share Code** → Distribute the 6-character code to students
6. **Monitor Players** → Watch students join in real-time with their scores updating
7. **End Game** → When complete, click "End Game & Create Groups"
8. **View Results** → See automatically balanced groups
9. **Download Report** → Export results as a text file for record-keeping

### For Students 👨‍🎓

1. **Open the app** → Click "Student"
2. **Enter Name** → Type your full name
3. **Enter Game Code** → Enter the 6-character code from your teacher
4. **Join Game** → Click "Join Game" and wait for quiz to begin
5. **Answer Questions** → Click the colored button for your answer before time runs out
6. **See Results** → View your final score and group assignment
7. **Leave** → Click "Leave Game" to return to home screen

### Quiz Mechanics
- **Question Display**: Clear, large text with 4 color-coded answer options
- **Timer**: Visible countdown in quiz header
- **Scoring**: 
  - Correct answers: 10 + (time remaining × 2) points
  - Incorrect answers: 0 points
- **Feedback**: Correct answer highlighted green, wrong answer in red (if applicable)
- **Auto-Advance**: Moves to next question after 2 seconds

---

## 🎨 Customization

### Adding Your Own Questions

Edit `sample-questions.js` and add to the `quizQuestions` array:

```javascript
{
    id: 11,
    text: "Your question here?",
    answers: ["Option A", "Option B", "Option C", "Option D"],
    correct: 1,        // Index of correct answer (0-3)
    timeLimit: 25      // Optional: custom time for this question
}
```

**Properties:**
- `id`: Unique identifier
- `text`: The question text
- `answers`: Array of 4 answer options
- `correct`: Index of correct answer (0, 1, 2, or 3)
- `timeLimit`: Optional time in seconds (defaults to 30)

### Changing Timer Default

In `sample-questions.js`, modify:
```javascript
const DEFAULT_QUESTION_TIME = 30;  // Change to your preferred default
```

### Customizing Colors & Styling

Edit `styles.css` and modify the CSS variables:

```css
:root {
    --primary-color: #2E75B6;
    --secondary-color: #D32F2F;
    --success-color: #4CAF50;
    --danger-color: #F44336;
    /* ... more variables ... */
}
```

**Answer Button Colors** (in `styles.css`):
```css
.answer-btn.btn-a { background-color: #FF4757; }  /* Red */
.answer-btn.btn-b { background-color: #0078D4; }  /* Blue */
.answer-btn.btn-c { background-color: #FFB348; }  /* Orange */
.answer-btn.btn-d { background-color: #5A62C1; }  /* Purple */
```

### Adjusting Scoring Logic

In `app.js`, find and modify the `answerQuestion()` function:

```javascript
if (isCorrect) {
    // Current formula: 10 + (remaining seconds × 2)
    const points = Math.max(10, Math.round(state.timeRemaining * 2));
    state.currentStudent.score += points;
}
```

---

## 🏗️ Architecture

### File Structure
```
fun-group/
├── index.html              # Main application structure
├── styles.css              # Complete styling (~600 lines)
├── app.js                  # Core application logic
├── sample-questions.js     # Quiz questions database
├── .github/
│   └── workflows/
│       └── deploy.yml      # GitHub Actions CI/CD
└── README.md              # This file
```

### Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (no dependencies!)
- **Hosting**: GitHub Pages (free)
- **Storage**: Browser Local Storage (for demo)
- **Browser Compatibility**: All modern browsers (Chrome, Firefox, Safari, Edge)

### Data Flow

```
Teacher                          Student
  ↓                                ↓
Generate Code → Game Active ← Join Game
  ↓                                ↓
Monitor Players             Answer Questions
  ↓                                ↓
End Game & Group        → Update Scores
  ↓                                ↓
Display Results              View Results
  ↓                                ↓
Download Report
```

### State Management

All state is stored in a centralized `state` object:
```javascript
{
    role: 'teacher' | 'student' | null,
    gameCode: 'ABC123',
    gameActive: boolean,
    numGroups: number,
    students: { name: { score, id }, ... },
    currentStudent: { name, code, score },
    currentQuestion: { id, text, answers, correct, timeLimit },
    timerInterval: setInterval ID,
    timeRemaining: number,
    teacherData: { players: [], groups: [] }
}
```

---

## ⚙️ Deployment

### GitHub Pages Automatic Deployment

The repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically:
1. Detects commits to the `main` branch
2. Builds (no build step needed for static site)
3. Deploys to GitHub Pages
4. Makes your site live at `https://[username].github.io/fun-group`

**To Enable:**
1. Go to repository Settings → Pages
2. Ensure "GitHub Actions" is selected as the deployment method
3. Make a commit to `main`
4. Your site will be live in ~1 minute

### Manual Deployment
Alternatively, you can manually select branch/folder in GitHub Pages settings and commit your changes.

---

## 🎓 Features Explained

### Smart Grouping Deep Dive

The algorithm ensures **no group has all strong or all weak students**:

```javascript
// 1. Sort students by score
[Alice(90), Bob(75), Charlie(85), Diana(70)]

// 2. Distribute round-robin
Group 1: [Alice(90), Diana(70)]    // avg: 80
Group 2: [Charlie(85), Bob(75)]    // avg: 80

// Result: Balanced teams perfect for collaborative learning!
```

### Timer & Scoring System

Points awarded = `10 + (secondsRemaining × 2)`

Examples:
- Answer correctly with 30s remaining: 70 points
- Answer correctly with 15s remaining: 40 points
- Answer correctly with 5s remaining: 20 points
- Answer incorrectly anytime: 0 points
- Time expires: 0 points (auto-advances)

### Report Generation

Example downloaded report:
```
GAME REPORT
Generated: 7/13/2026, 11:30 PM
Game Code: ABC123
Total Players: 6
Number of Groups: 3

ALL PLAYERS (Ranked by Score):
Name                           Score
--------------------------------------
Alice                          90
Charlie                        85
Bob                            75
Diana                          70
Eve                            65
Frank                          60

GROUPS:
========================================

Group 1 (Average Score: 80)
--------------------------------------
Alice                          90
Diana                          70

Group 2 (Average Score: 80)
--------------------------------------
Charlie                        85
Bob                            75

Group 3 (Average Score: 62)
--------------------------------------
Eve                            65
Frank                          60
```

---

## 🔧 Advanced Customization

### Changing Number of Questions
In `app.js`, find `nextQuestion()`:
```javascript
const questions = getRandomQuestions(5);  // Change 5 to desired count
```

### Modifying Group Distribution
In `app.js`, find `createGroups()` function to adjust the round-robin algorithm.

### Styling Dark Mode
Add to `styles.css`:
```css
@media (prefers-color-scheme: dark) {
    body {
        background-color: #1a1a1a;
        color: #ffffff;
    }
}
```

---

## 🚀 Future Enhancements

- [ ] Real-time sync using Firebase/WebSocket
- [ ] Teacher dashboard: upload custom question sets
- [ ] Quiz timer with audio/visual alerts
- [ ] Leaderboard with animations
- [ ] Sound effects and celebration animations
- [ ] Mobile app (React Native)
- [ ] Multiple quiz sessions tracking
- [ ] Student progress analytics
- [ ] Export results to CSV/Excel
- [ ] QR code for easy code sharing
- [ ] Teacher statistics dashboard
- [ ] Difficulty level indicators
- [ ] Question bank management UI
- [ ] Session history

---

## 🤝 Contributing

Found a bug or have a suggestion? Feel free to open an issue or submit a pull request!

---

## 📝 License

MIT License - Feel free to use and modify for your classroom!

---

## 📞 Support

For issues, questions, or feature requests:
1. Check the README for solutions
2. Review the code comments in `app.js`, `sample-questions.js`, and `styles.css`
3. Open a GitHub Issue in this repository
4. Contact the repository owner

---

## 🎯 Quick Troubleshooting

**Q: Students can't join the game**
- A: Verify the game code format (6 alphanumeric characters)
- Ensure the teacher has clicked "Start Game" before students try to join

**Q: Timer not displaying**
- A: Check browser console for errors
- Ensure `sample-questions.js` is loaded before `app.js` in HTML

**Q: Scores not updating**
- A: Refresh the page
- Check that students are answering within the time limit

**Q: Report won't download**
- A: Try a different browser (Chrome recommended)
- Disable browser privacy/ad blockers temporarily

---

**Created for educators who want an engaging, easy-to-use quiz tool for their students.** 🎓✨

Happy teaching! 🍎
