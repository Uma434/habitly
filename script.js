
const habitForm = document.getElementById("habit-form");
const habitInput = document.getElementById("habit-input");
const habitList = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");

const totalHabits = document.getElementById("total-habits");
const completedHabits = document.getElementById("completed-habits");
const bestStreakElement = document.getElementById("best-streak");
const weeklyRateElement = document.getElementById("weekly-rate");
const habitCount = document.getElementById("habit-count");

const todayDate = document.getElementById("today-date");
const quoteText = document.getElementById("quote-text");

const filterButtons = document.querySelectorAll(".filter-btn");

let habits = JSON.parse(localStorage.getItem("habitly-data")) || [];
let currentFilter = "all";
let weeklyChart = null;

// Get local date in YYYY-MM-DD format
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getLocalDate();

// Display today's date
function displayDate() {
    todayDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Save habits
function saveHabits() {
    localStorage.setItem("habitly-data", JSON.stringify(habits));
}

// Add new habit
habitForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const habitName = habitInput.value.trim();

    if (habitName === "") {
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: habitName,
        completedDates: [],
        createdAt: today
    };

    habits.push(newHabit);

    saveHabits();
    renderHabits();

    habitInput.value = "";
});

// Check whether habit is completed today
function isCompletedToday(habit) {
    return habit.completedDates.includes(today);
}

// Calculate habit streak
function calculateStreak(habit) {
    const completedDates = [...new Set(habit.completedDates)].sort();

    if (completedDates.length === 0) {
        return 0;
    }

    let streak = 0;
    const currentDate = new Date();

    // Count from today, or yesterday if today is not completed
    if (!completedDates.includes(today)) {
        currentDate.setDate(currentDate.getDate() - 1);
    }

    while (true) {
        const dateString = getLocalDate(currentDate);

        if (completedDates.includes(dateString)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

// Delete habit
function deleteHabit(id) {
    habits = habits.filter(habit => habit.id !== id);

    saveHabits();
    renderHabits();
}

// Toggle habit completion
function toggleHabit(id) {
    const habit = habits.find(item => item.id === id);

    if (!habit) {
        return;
    }

    if (isCompletedToday(habit)) {
        habit.completedDates = habit.completedDates.filter(
            date => date !== today
        );
    } else {
        habit.completedDates.push(today);
    }

    saveHabits();
    renderHabits();
}

// Filter habits
function getFilteredHabits() {
    if (currentFilter === "done") {
        return habits.filter(isCompletedToday);
    }

    if (currentFilter === "pending") {
        return habits.filter(habit => !isCompletedToday(habit));
    }

    return habits;
}

// Render habit cards
function renderHabits() {
    habitList.innerHTML = "";

    const filteredHabits = getFilteredHabits();

    emptyMessage.style.display =
        filteredHabits.length === 0 ? "block" : "none";

    filteredHabits.forEach(habit => {
        const completed = isCompletedToday(habit);
        const streak = calculateStreak(habit);

        const habitCard = document.createElement("div");
        habitCard.className = "habit";

        if (completed) {
            habitCard.classList.add("completed");
        }

        const habitInfo = document.createElement("div");
        habitInfo.className = "habit-info";

        const habitName = document.createElement("h3");
        habitName.textContent = habit.name;

        const streakText = document.createElement("p");
        streakText.className = "streak-info";
        streakText.textContent = `Current streak: ${streak} days`;

        habitInfo.appendChild(habitName);
        habitInfo.appendChild(streakText);

        const status = document.createElement("span");
        status.className = "habit-status";
        status.textContent = completed ? "Done" : "Pending";

        const actions = document.createElement("div");
        actions.className = "habit-actions";

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.textContent = completed ? "Undo" : "Complete";
        completeButton.addEventListener("click", () => {
            toggleHabit(habit.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteHabit(habit.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        habitCard.appendChild(habitInfo);
        habitCard.appendChild(status);
        habitCard.appendChild(actions);

        habitList.appendChild(habitCard);
    });

    habitCount.textContent = `${habits.length} habits`;

    updateSummary();
    updateWeeklyChart();
}

// Update summary statistics
function updateSummary() {
    const completedTodayCount = habits.filter(isCompletedToday).length;

    totalHabits.textContent = habits.length;
    completedHabits.textContent = completedTodayCount;

    const streaks = habits.map(calculateStreak);
    const bestStreak = streaks.length > 0 ? Math.max(...streaks) : 0;

    bestStreakElement.textContent = `${bestStreak} days`;

    const weeklyRate = calculateWeeklyRate();
    weeklyRateElement.textContent = `${weeklyRate}%`;
}

// Get last 7 days
function getLastSevenDays() {
    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        days.push({
            date: getLocalDate(date),
            label: date.toLocaleDateString("en-IN", {
                weekday: "short"
            })
        });
    }

    return days;
}

// Calculate weekly completion rate
function calculateWeeklyRate() {
    const days = getLastSevenDays();

    if (habits.length === 0) {
        return 0;
    }

    const possibleCompletions = habits.length * days.length;

    let actualCompletions = 0;

    habits.forEach(habit => {
        days.forEach(day => {
            if (habit.completedDates.includes(day.date)) {
                actualCompletions++;
            }
        });
    });

    return Math.round(
        (actualCompletions / possibleCompletions) * 100
    );
}

// Create or update weekly chart
function updateWeeklyChart() {
    const chartCanvas = document.getElementById("weekly-chart");

    if (!chartCanvas || typeof Chart === "undefined") {
        return;
    }

    const days = getLastSevenDays();

    const completionData = days.map(day => {
        return habits.reduce((count, habit) => {
            return count + (
                habit.completedDates.includes(day.date) ? 1 : 0
            );
        }, 0);
    });

    if (weeklyChart) {
        weeklyChart.destroy();
    }

    weeklyChart = new Chart(chartCanvas, {
        type: "bar",

        data: {
            labels: days.map(day => day.label),

            datasets: [{
                label: "Completed Habits",
                data: completionData,
                backgroundColor: "#8b5cf6",
                borderRadius: 8,
                barThickness: 28
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                        stepSize: 1
                    }
                }
            },

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Filter button events
filterButtons.forEach(button => {
    button.addEventListener("click", function () {
        currentFilter = this.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderHabits();
    });
});

// Fetch daily quote
async function fetchDailyQuote() {
    try {
        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch quote");
        }

        const data = await response.json();
        quoteText.textContent = data.quote;

    } catch (error) {
        quoteText.textContent =
            "Small steps every day lead to big results.";
    }
}

// Initialize application
function initializeApp() {
    displayDate();
    fetchDailyQuote();
    renderHabits();
}

initializeApp();
