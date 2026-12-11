
// HTML Elements
const habitForm = document.getElementById("habit-form");
const habitInput = document.getElementById("habit-input");
const habitList = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");


// Get local date without timezone issues
function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getToday();


// Display current date
document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).toUpperCase();


// Default habits
const defaultHabits = [
    {
        id: 1,
        name: "Drink 3L Water",
        description: "Stay hydrated and healthy.",
        icon: "droplet",
        completedDates: []
    },
    {
        id: 2,
        name: "Exercise 30 Minutes",
        description: "Move your body every day.",
        icon: "dumbbell",
        completedDates: []
    },
    {
        id: 3,
        name: "Read 20 Pages",
        description: "Learn something new daily.",
        icon: "book-open",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditate 10 Minutes",
        description: "Relax your mind and focus.",
        icon: "brain",
        completedDates: []
    },
    {
        id: 5,
        name: "Sleep 8 Hours",
        description: "Give your body enough rest.",
        icon: "moon",
        completedDates: []
    }
];


// Load habits from localStorage
let habits;

try {
    const savedHabits = localStorage.getItem("habitly-data");
    habits = savedHabits ? JSON.parse(savedHabits) : defaultHabits;

    if (!Array.isArray(habits)) {
        habits = defaultHabits;
    }
} catch (error) {
    habits = defaultHabits;
}


// Save habits
function saveHabits() {
    localStorage.setItem("habitly-data", JSON.stringify(habits));
}


// Check completion status
function isCompleted(habit) {
    return habit.completedDates.includes(today);
}


// Get icon path
function getIcon(icon) {
    return `https://cdn.jsdelivr.net/npm/lucide-static@1.84.0/icons/${icon}.svg`;
}


// Display habits
function displayHabits() {

    habitList.innerHTML = "";

    emptyMessage.style.display =
        habits.length === 0 ? "block" : "none";

    habits.forEach(function (habit) {

        const completed = isCompleted(habit);

        const card = document.createElement("div");

        card.className = completed ? "habit done" : "habit";

        const iconBox = document.createElement("div");
        iconBox.className = "habit-icon exercise";

        const iconImage = document.createElement("img");
        iconImage.src = getIcon(habit.icon);
        iconImage.alt = habit.name;

        iconBox.appendChild(iconImage);

        const actions = document.createElement("div");
        actions.className = "habit-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.dataset.id = habit.id;
        completeButton.title = completed ? "Mark pending" : "Mark completed";

        const completeImage = document.createElement("img");
        completeImage.src = getIcon(
            completed ? "square-check" : "square"
        );
        completeImage.alt = completed ? "Completed" : "Pending";

        completeButton.appendChild(completeImage);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = habit.id;
        deleteButton.title = "Delete habit";

        const deleteImage = document.createElement("img");
        deleteImage.src = getIcon("trash-2");
        deleteImage.alt = "Delete";

        deleteButton.appendChild(deleteImage);

        actions.append(completeButton, deleteButton);

        const status = document.createElement("span");
        status.className = completed ? "completed" : "pending";
        // status.textContent = completed ? "✓ Completed" : "○ Pending";

        const heading = document.createElement("h3");
        heading.textContent = habit.name;

        const description = document.createElement("p");
        description.textContent = habit.description;

        const progressInfo = document.createElement("div");
        progressInfo.className = "progress-info";

        const progressText = document.createElement("span");
        progressText.textContent = completed ? "Completed today" : "Not completed";

        const percentage = document.createElement("span");
        percentage.textContent = completed ? "100%" : "0%";

        progressInfo.append(progressText, percentage);

        const bar = document.createElement("div");
        bar.className = "bar";

        const fill = document.createElement("div");
        fill.className = "fill";

        fill.style.width = completed ? "100%" : "0%";

        bar.appendChild(fill);

        card.append(
            iconBox,
            actions,
            status,
            heading,
            description,
            progressInfo,
            bar
        );

        habitList.appendChild(card);
    });

    updateSummary();
}


// Add new habit
habitForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = habitInput.value.trim();

    if (!name) {
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: name,
        description: "Make today count.",
        icon: "sparkles",
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();
    displayHabits();

    habitForm.reset();
});


// Complete and delete habits
habitList.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);

    // Mark habit completed or pending
    if (button.classList.contains("complete-btn")) {

        const habit = habits.find(item => item.id === id);

        if (!habit) return;

        if (isCompleted(habit)) {

            habit.completedDates = habit.completedDates.filter(
                date => date !== today
            );

        } else {

            habit.completedDates.push(today);
        }

        saveHabits();
        displayHabits();
    }


    // Delete habit
    if (button.classList.contains("delete-btn")) {

        habits = habits.filter(item => item.id !== id);

        saveHabits();
        displayHabits();
    }
});


// Update dashboard summary
function updateSummary() {

    const total = habits.length;

    const completed = habits.filter(isCompleted).length;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-habits").textContent =
        String(total).padStart(2, "0");

    document.getElementById("completed-habits").textContent =
        String(completed).padStart(2, "0");

    document.getElementById("success-rate").textContent =
        rate + "%";

    document.getElementById("habit-count").textContent =
        `${completed} of ${total} completed`;

    document.getElementById("current-streak").textContent =
        getStreak() + " Days";
}


// Calculate consecutive-day streak
function getStreak() {

    const completedDays = new Set();

    habits.forEach(function (habit) {
        habit.completedDates.forEach(function (date) {
            completedDays.add(date);
        });
    });

    let streak = 0;
    const date = new Date();

    while (true) {

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        const dateString = `${year}-${month}-${day}`;

        if (completedDays.has(dateString)) {

            streak++;
            date.setDate(date.getDate() - 1);

        } else {
            break;
        }
    }

    return streak;
}


// Daily quote API
async function loadQuote() {

    const quoteText = document.getElementById("quote-text");
    const quoteAuthor = document.getElementById("quote-author");

    const savedQuote = localStorage.getItem("habitly-quote");

    if (savedQuote) {

        try {
            const quote = JSON.parse(savedQuote);

            if (quote.date === today) {
                quoteText.textContent = quote.text;
                quoteAuthor.textContent = "- " + quote.author;
                return;
            }

        } catch (error) {
            localStorage.removeItem("habitly-quote");
        }
    }

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote API request failed");
        }

        const data = await response.json();

        const quote = {
            text: data.quote,
            author: data.author,
            date: today
        };

        localStorage.setItem(
            "habitly-quote",
            JSON.stringify(quote)
        );

        quoteText.textContent = quote.text;
        quoteAuthor.textContent = "- " + quote.author;

    } catch (error) {

        console.log("Quote error:", error);

        quoteText.textContent =
            "Consistency is more important than perfection.";

        quoteAuthor.textContent = "- Habitly";
    }
}


// Start application
displayHabits();
loadQuote();
