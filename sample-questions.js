// Sample quiz questions - you can customize these for your needs
const quizQuestions = [
    {
        id: 1,
        text: "What is the capital of France?",
        answers: ["London", "Paris", "Berlin", "Madrid"],
        correct: 1
    },
    {
        id: 2,
        text: "Which planet is known as the Red Planet?",
        answers: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        id: 3,
        text: "What is the largest ocean on Earth?",
        answers: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        correct: 3
    },
    {
        id: 4,
        text: "Who painted the Mona Lisa?",
        answers: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
        correct: 2
    },
    {
        id: 5,
        text: "What is the chemical symbol for Gold?",
        answers: ["Go", "Gd", "Au", "Ag"],
        correct: 2
    },
    {
        id: 6,
        text: "In what year did the Titanic sink?",
        answers: ["1912", "1905", "1920", "1898"],
        correct: 0
    },
    {
        id: 7,
        text: "What is the smallest prime number?",
        answers: ["0", "1", "2", "3"],
        correct: 2
    },
    {
        id: 8,
        text: "Which country is home to the kangaroo?",
        answers: ["New Zealand", "Australia", "Papua New Guinea", "Fiji"],
        correct: 1
    },
    {
        id: 9,
        text: "What is the main ingredient in guacamole?",
        answers: ["Tomato", "Avocado", "Lime", "Pepper"],
        correct: 1
    },
    {
        id: 10,
        text: "How many sides does a hexagon have?",
        answers: ["5", "6", "7", "8"],
        correct: 1
    }
];

// Function to get random questions
function getRandomQuestions(count) {
    const shuffled = [...quizQuestions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, quizQuestions.length));
}

// Function to get a specific question by ID
function getQuestionById(id) {
    return quizQuestions.find(q => q.id === id);
}
