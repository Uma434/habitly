
"use strict";



const habitForm = document.getElementById("habit-form");
const habitInput = document.getElementById("habit-input");
const habitList = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");
const filterButtons = document.querySelectorAll(".filter-btn");

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

let activeFilter = "all";




function getDateDaysAgo(daysAgo = 0) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getDateDaysAgo(0);

document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).toUpperCase();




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




function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitly-data");

        if (!savedHabits) {
            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));
        }

        const parsedHabits = JSON.parse(savedHabits);

        if (!Array.isArray(parsedHabits)) {
            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));
        }

        return parsedHabits.map(habit => ({
            ...habit,
            completedDates: Array.isArray(habit.completedDates)
                ? [...new Set(habit.completedDates)]
                : []
        }));

    } catch (error) {
        console.error("Unable to load habits:", error);

        return defaultHabits.map(habit => ({
            ...habit,
            completedDates: []
        }));
    }
}

let habits = loadHabits();

function saveHabits() {
    try {
        localStorage.setItem("habitly-data", JSON.stringify(habits));
    } catch (error) {
        console.error("Unable to save habits:", error);
        alert("Your changes could not be saved in this browser.");
    }
}




function isCompleted(habit, date = today) {
    return habit.completedDates.includes(date);
}

function getIcon(iconName) {
    return `https://cdn.jsdelivr.net/npm/lucide-static@1.84.0/icons/${iconName}.svg`;
}




function getHabitStreak(habit) {
    const firstDayToCheck = isCompleted(habit, today) ? 0 : 1;
    let streak = 0;

    for (let daysAgo = firstDayToCheck; ; daysAgo++) {
        const date = getDateDaysAgo(daysAgo);

        if (isCompleted(habit, date)) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
}

function getBestHabitStreak(habit) {
    const dates = [...new Set(habit.completedDates)]
        .filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date))
        .sort();

    let bestStreak = 0;
    let currentStreak = 0;
    let previousDate = null;

    dates.forEach(date => {
        if (previousDate === null) {
            currentStreak = 1;
        } else {
            const previous = new Date(`${previousDate}T12:00:00`);
            const current = new Date(`${date}T12:00:00`);

            const difference = Math.round(
                (current - previous) / (24 * 60 * 60 * 1000)
            );

            currentStreak = difference === 1
                ? currentStreak + 1
                : 1;
        }

        bestStreak = Math.max(bestStreak, currentStreak);
        previousDate = date;
    });

    return bestStreak;
}




function createHabitCard(habit) {
    const completed = isCompleted(habit);
    const streak = getHabitStreak(habit);

    const card = document.createElement("article");
    card.className = completed ? "habit done" : "habit";


    const iconBox = document.createElement("div");

    const iconClasses = {
        droplet: "water",
        book: "reading",
        "book-open": "reading",
        brain: "meditation",
        moon: "sleep",
        dumbbell: "exercise"
    };

    iconBox.className =
        `habit-icon ${iconClasses[habit.icon] || "exercise"}`;

    const iconImage = document.createElement("img");
    iconImage.src = getIcon(habit.icon);
    iconImage.alt = "";

    iconBox.appendChild(iconImage);

    // Actions
    const actions = document.createElement("div");
    actions.className = "habit-actions";

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "complete-btn";
    completeButton.dataset.id = habit.id;

    completeButton.title = completed
        ? "Mark as pending"
        : "Mark as completed";

    completeButton.setAttribute(
        "aria-label",
        completeButton.title
    );

    const completeImage = document.createElement("img");
    completeImage.src = getIcon(
        completed ? "square-check" : "square"
    );
    completeImage.alt = "";

    completeButton.appendChild(completeImage);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.dataset.id = habit.id;
    deleteButton.title = "Delete habit";
    deleteButton.setAttribute("aria-label", "Delete habit");

    const deleteImage = document.createElement("img");
    deleteImage.src = getIcon("trash-2");
    deleteImage.alt = "";

    deleteButton.appendChild(deleteImage);

    actions.append(completeButton, deleteButton);

    // Status
    const status = document.createElement("span");
    status.className =
        `status-badge ${completed ? "completed" : "pending"}`;

    status.textContent = completed ? "Completed" : "Pending";

    // Name
    const heading = document.createElement("h3");
    heading.textContent = habit.name;

    const description = document.createElement("p");
    description.textContent =
        habit.description || "Make today count.";

    // Streak
    const streakLabel = document.createElement("div");
    streakLabel.className = "streak-label";

    const streakIcon = document.createElement("img");
    streakIcon.src = getIcon("flame");
    streakIcon.alt = "";

    const streakText = document.createElement("span");
    streakText.textContent =
        `${streak} day${streak === 1 ? "" : "s"} streak`;

    streakLabel.append(streakIcon, streakText);

    // Progress
    const progressInfo = document.createElement("div");
    progressInfo.className = "progress-info";

    const progressText = document.createElement("span");
    progressText.textContent =
        completed ? "Completed today" : "Not completed";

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
        streakLabel,
        progressInfo,
        bar
    );

    return card;
}



function getFilteredHabits() {
    if (activeFilter === "done") {
        return habits.filter(habit => isCompleted(habit));
    }

    if (activeFilter === "pending") {
        return habits.filter(habit => !isCompleted(habit));
    }

    return habits;
}

function displayHabits() {
    habitList.innerHTML = "";

    const filteredHabits = getFilteredHabits();

    emptyMessage.style.display =
        filteredHabits.length === 0 ? "block" : "none";

    filteredHabits.forEach(habit => {
        habitList.appendChild(createHabitCard(habit));
    });

    updateSummary();
}




habitForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = habitInput.value.trim();

    if (!name) {
        return;
    }

    const newHabit = {
        id: Date.now(),
        name,
        description: "Make today count.",
        icon: "sparkles",
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();
    habitForm.reset();

    activeFilter = "all";
    updateActiveFilterButton();
    displayHabits();
});




habitList.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);
    const habit = habits.find(item => item.id === id);

    if (!habit) {
        return;
    }

    if (button.classList.contains("complete-btn")) {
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

    if (button.classList.contains("delete-btn")) {
        habits = habits.filter(item => item.id !== id);

        saveHabits();
        displayHabits();
    }
});




function updateActiveFilterButton() {
    filterButtons.forEach(button => {
        const isActive =
            button.dataset.filter === activeFilter;

        button.classList.toggle("active", isActive);
    });
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        updateActiveFilterButton();
        displayHabits();
    });
});




function getWeeklyData() {
    const weeklyData = [];

    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
        const date = getDateDaysAgo(daysAgo);

        const completedCount = habits.filter(habit =>
            isCompleted(habit, date)
        ).length;

        const label = new Date(`${date}T12:00:00`)
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        weeklyData.push({
            date,
            label,
            count: completedCount
        });
    }

    return weeklyData;
}




function displayWeeklyChart() {
    const chart = document.getElementById("weekly-chart");
    const weeklyData = getWeeklyData();

    chart.innerHTML = "";

    const maxCount = Math.max(
        1,
        ...weeklyData.map(day => day.count)
    );

    const totalCompletions = weeklyData.reduce(
        (total, day) => total + day.count,
        0
    );

    document.getElementById("weekly-total").textContent =
        `${totalCompletions} completion${totalCompletions === 1 ? "" : "s"}`;

    weeklyData.forEach(day => {
        const dayColumn = document.createElement("div");
        dayColumn.className = "chart-day";

        const barArea = document.createElement("div");
        barArea.className = "chart-bar-area";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        if (day.date === today) {
            bar.classList.add("today");
        }

        const barHeight = day.count === 0
            ? 4
            : (day.count / maxCount) * 100;

        bar.style.height = `${barHeight}%`;

        const value = document.createElement("span");
        value.className = "chart-value";
        value.textContent = day.count;

        bar.appendChild(value);
        barArea.appendChild(bar);

        const label = document.createElement("span");
        label.className = "chart-label";
        label.textContent = day.label;

        if (day.date === today) {
            label.classList.add("today");
        }

        dayColumn.append(barArea, label);
        chart.appendChild(dayColumn);
    });
}




function getWeeklyCompletionRate() {
    if (habits.length === 0) {
        return 0;
    }

    const weeklyData = getWeeklyData();

    const completedCount = weeklyData.reduce(
        (total, day) => total + day.count,
        0
    );

    const possibleCompletions = habits.length * 7;

    return Math.round(
        (completedCount / possibleCompletions) * 100
    );
}




function getBestStreak() {
    return habits.reduce((best, habit) => {
        return Math.max(best, getBestHabitStreak(habit));
    }, 0);
}




function updateSummary() {
    const total = habits.length;

    const completedToday = habits.filter(
        habit => isCompleted(habit)
    ).length;

    document.getElementById("total-habits").textContent =
        String(total).padStart(2, "0");

    document.getElementById("completed-habits").textContent =
        String(completedToday).padStart(2, "0");

    document.getElementById("best-streak").textContent =
        `${getBestStreak()} Days`;

    document.getElementById("weekly-rate").textContent =
        `${getWeeklyCompletionRate()}%`;

    document.getElementById("habit-count").textContent =
        `${completedToday} of ${total} completed`;

    displayWeeklyChart();
}




async function loadQuote() {
    const quoteText = document.getElementById("quote-text");
    const quoteAuthor = document.getElementById("quote-author");

    try {
        const savedQuote = localStorage.getItem("habitly-quote");

        if (savedQuote) {
            const quote = JSON.parse(savedQuote);

            if (quote.date === today && quote.text) {
                quoteText.textContent = quote.text;

                quoteAuthor.textContent = quote.author
                    ? `- ${quote.author}`
                    : "";

                return;
            }
        }
    } catch (error) {
        console.error("Unable to load saved quote:", error);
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
        quoteAuthor.textContent = `- ${quote.author}`;

    } catch (error) {
        console.error("Quote API error:", error);

        quoteText.textContent =
            "Consistency is more important than perfection.";

        quoteAuthor.textContent = "- Habitly";
    }
}




function getInitialTheme() {
    try {
        const savedTheme = localStorage.getItem("habitly-theme");

        if (savedTheme === "dark" || savedTheme === "light") {
            return savedTheme;
        }
    } catch (error) {
        console.error("Unable to read theme preference:", error);
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    const isDark = theme === "dark";

    themeIcon.src = isDark
        ? getIcon("sun")
        : getIcon("moon");

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );
}

let currentTheme = getInitialTheme();

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "light"
        ? "dark"
        : "light";

    try {
        localStorage.setItem("habitly-theme", currentTheme);
    } catch (error) {
        console.error("Unable to save theme preference:", error);
    }

    applyTheme(currentTheme);
});



displayHabits();
loadQuote();
