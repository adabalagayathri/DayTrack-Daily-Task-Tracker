
// ======================================
// DAYTRACK - DAILY TASK TRACKER
// ======================================

// HTML Elements

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskPriority = document.getElementById("taskPriority");
const taskCategory = document.getElementById("taskCategory");
const taskFilter = document.getElementById("taskFilter");
const categoryFilter = document.getElementById("categoryFilter");
const taskSort = document.getElementById("taskSort");
const searchTask = document.getElementById("searchTask");
const celebrationMessage = document.getElementById("celebrationMessage");
const exportBtn = document.getElementById("exportBtn");

const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const upcomingReminders = document.getElementById("upcomingReminders");

const dailyNotes = document.getElementById("dailyNotes");
const saveNotesBtn = document.getElementById("saveNotesBtn");
const notesMessage = document.getElementById("notesMessage");

const themeToggle = document.getElementById("themeToggle");

const calendarGrid = document.getElementById("calendarGrid");
const monthYear = document.getElementById("monthYear");
const calendarMessage = document.getElementById("calendarMessage");

const today = new Date().toDateString();
const taskKey = "tasks-" + today;
const notesKey = "notes-" + today;

let currentCalendarDate = new Date();


// ======================================
// DARK MODE / LIGHT MODE
// ======================================

function applyTheme(theme) {
    document.body.classList.toggle("dark-mode", theme === "dark");

    themeToggle.textContent =
        theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", function() {
    const isDark = document.body.classList.contains("dark-mode");
    const newTheme = isDark ? "light" : "dark";

    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
});


// ======================================
// LOAD TODAY'S TASKS
// ======================================

let savedTasks = localStorage.getItem(taskKey);
let tasks = [];

if (savedTasks === null) {
    const oldTasks = localStorage.getItem("tasks");

    if (oldTasks !== null) {
        tasks = JSON.parse(oldTasks);
        localStorage.setItem(taskKey, JSON.stringify(tasks));
        localStorage.removeItem("tasks");
    }
} else {
    tasks = JSON.parse(savedTasks);
}

// Give old tasks default values

tasks.forEach(function(task) {
    if (!task.priority) {
        task.priority = "Medium";
    }

    // Default category for previously saved tasks
    if (!task.category) {
        task.category = "Personal";
    }

    if (task.reminderSent === undefined) {
        task.reminderSent = false;
    }
});

function saveTasks() {
    localStorage.setItem(taskKey, JSON.stringify(tasks));
}


// ======================================
// GET TASKS FROM ALL DAYS
// ======================================

function getAllStoredTasks() {
    let allTasks = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && key.startsWith("tasks-")) {
            try {
                const saved = JSON.parse(localStorage.getItem(key));

                if (Array.isArray(saved)) {
                    saved.forEach(function(task, index) {
                        allTasks.push({
                            task: task,
                            storageKey: key,
                            index: index
                        });
                    });
                }
            } catch (error) {
                console.log("Could not read tasks from:", key);
            }
        }
    }

    return allTasks;
}


// ======================================
// DAILY NOTES
// ======================================

dailyNotes.value = localStorage.getItem(notesKey) || "";

saveNotesBtn.addEventListener("click", function() {
    const note = dailyNotes.value.trim();

    if (note === "") {
        notesMessage.textContent = "Please write your notes!";
        notesMessage.style.color = "red";
        return;
    }

    localStorage.setItem(notesKey, note);

    notesMessage.textContent = "Notes saved successfully!";
    notesMessage.style.color = "green";
});


// ======================================
// TODAY'S DATE
// ======================================

document.getElementById("todayDate").textContent = today;


// ======================================
// DAILY SUMMARY
// ======================================

function updateSummary() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progress").textContent = percentage + "%";

    document.getElementById("dailyProgressBar").style.width =
        percentage + "%";
}


// ======================================
// WEEKLY SUMMARY
// ======================================

function updateWeeklySummary() {
    let weeklyTotal = 0;
    let weeklyCompleted = 0;

    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = "tasks-" + date.toDateString();
        const saved = localStorage.getItem(key);

        if (saved !== null) {
            const dailyTasks = JSON.parse(saved);

            weeklyTotal += dailyTasks.length;

            weeklyCompleted += dailyTasks.filter(function(task) {
                return task.completed;
            }).length;
        }
    }

    const percentage = weeklyTotal === 0
        ? 0
        : Math.round((weeklyCompleted / weeklyTotal) * 100);

    document.getElementById("weeklyTotal").textContent = weeklyTotal;
    document.getElementById("weeklyCompleted").textContent = weeklyCompleted;
    document.getElementById("weeklyProgress").textContent = percentage + "%";

    document.getElementById("weeklyProgressBar").style.width =
        percentage + "%";
}


// ======================================
// DAILY STREAK
// ======================================

function updateStreak() {
    let streak = 0;
    let date = new Date();

    const completedToday = tasks.some(function(task) {
        return task.completed;
    });

    if (!completedToday) {
        date.setDate(date.getDate() - 1);
    }

    while (true) {
        const key = "tasks-" + date.toDateString();
        const saved = localStorage.getItem(key);

        if (saved === null) break;

        const dailyTasks = JSON.parse(saved);

        const hasCompletedTask = dailyTasks.some(function(task) {
            return task.completed;
        });

        if (!hasCompletedTask) break;

        streak++;
        date.setDate(date.getDate() - 1);
    }

    document.getElementById("streakCount").textContent =
        streak + (streak === 1 ? " Day 🔥" : " Days 🔥");

    document.getElementById("streakMessage").textContent =
        streak === 0
            ? "Complete a task today to start your streak!"
            : "Amazing! Keep your " + streak + " day streak going!";
}


// ======================================
// COMPLETION CELEBRATION
// ======================================

function updateCelebration() {
    const allCompleted = tasks.length > 0 &&
        tasks.every(function(task) {
            return task.completed;
        });

    if (allCompleted) {
        celebrationMessage.innerHTML = "Amazing Work! 🎉";
        celebrationMessage.classList.add("show");
    } else {
        celebrationMessage.innerHTML = "";
        celebrationMessage.classList.remove("show");
    }
}


// ======================================
// UPCOMING REMINDERS
// ======================================

function displayUpcomingReminders() {
    upcomingReminders.innerHTML = "";

    const now = new Date();

    const upcoming = getAllStoredTasks()
        .filter(function(item) {
            const task = item.task;

            if (
                !task.reminderDate ||
                !task.reminderTime ||
                task.completed ||
                task.reminderSent
            ) {
                return false;
            }

            const reminderDate = new Date(
                task.reminderDate + "T" + task.reminderTime
            );

            return !isNaN(reminderDate.getTime()) &&
                reminderDate > now;
        })
        .sort(function(a, b) {
            const dateA = new Date(
                a.task.reminderDate + "T" + a.task.reminderTime
            );

            const dateB = new Date(
                b.task.reminderDate + "T" + b.task.reminderTime
            );

            return dateA - dateB;
        });

    if (upcoming.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No upcoming reminders yet!";
        upcomingReminders.appendChild(message);
        return;
    }

    upcoming.forEach(function(item) {
        const task = item.task;

        const reminderItem = document.createElement("div");
        reminderItem.className = "upcoming-item";

        const name = document.createElement("strong");
        name.textContent = task.name;

        const date = document.createElement("p");
        date.textContent = "📅 " + task.reminderDate;

        const time = document.createElement("p");
        time.textContent = "⏰ " + task.reminderTime;

        const priority = document.createElement("small");
        priority.textContent = "Priority: " + (task.priority || "Medium");

        reminderItem.appendChild(name);
        reminderItem.appendChild(date);
        reminderItem.appendChild(time);
        reminderItem.appendChild(priority);

        upcomingReminders.appendChild(reminderItem);
    });
}


// ======================================
// DISPLAY TASKS
// ======================================

function displayTasks() {
    taskList.innerHTML = "";

    const filter = taskFilter.value;
    const selectedCategory = categoryFilter.value;
    const sort = taskSort.value;
    const search = searchTask.value.toLowerCase().trim();

    let displayedTasks = tasks.map(function(task, index) {
        return {
            task: task,
            originalIndex: index
        };
    });

    // Filter by status and priority

    if (filter === "pending") {
        displayedTasks = displayedTasks.filter(function(item) {
            return !item.task.completed;
        });
    } else if (filter === "completed") {
        displayedTasks = displayedTasks.filter(function(item) {
            return item.task.completed;
        });
    } else if (
        filter === "High" ||
        filter === "Medium" ||
        filter === "Low"
    ) {
        displayedTasks = displayedTasks.filter(function(item) {
            return item.task.priority === filter;
        });
    }

    // Filter by category

    if (selectedCategory !== "all") {
        displayedTasks = displayedTasks.filter(function(item) {
            return (item.task.category || "Personal") === selectedCategory;
        });
    }

    // Search tasks

    displayedTasks = displayedTasks.filter(function(item) {
        const taskName = item.task.name.toLowerCase();
        const taskCategoryName =
            (item.task.category || "Personal").toLowerCase();

        return taskName.includes(search) ||
            taskCategoryName.includes(search);
    });

    // Sort tasks

    if (sort === "priority") {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        displayedTasks.sort(function(a, b) {
            return priorityOrder[a.task.priority] -
                priorityOrder[b.task.priority];
        });
    }

    // Display matching tasks

    displayedTasks.forEach(function(item) {
        const task = item.task;
        const index = item.originalIndex;

        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const span = document.createElement("span");
        span.textContent = task.name;

        if (task.completed) {
            span.style.textDecoration = "line-through";
            span.style.color = "#999";
        }

        const priorityLabel = document.createElement("span");
        priorityLabel.textContent = task.priority || "Medium";
        priorityLabel.className =
            "priority-label " + (task.priority || "Medium").toLowerCase();

        // Display category

        const categoryLabel = document.createElement("small");
        const category = task.category || "Personal";

        const categoryIcons = {
            College: "🎓",
            Personal: "💜",
            Work: "💼",
            Other: "📌"
        };

        categoryLabel.textContent =
            (categoryIcons[category] || "📌") + " " + category;

        categoryLabel.className = "category-label";

        const reminderLabel = document.createElement("small");

        if (task.reminderDate && task.reminderTime) {
            reminderLabel.textContent =
                " 🔔 " + task.reminderDate + " at " + task.reminderTime;
        }

        checkbox.addEventListener("change", function() {
            tasks[index].completed = checkbox.checked;
            saveTasks();
            displayTasks();
        });

        // EDIT TASK

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", function() {
            const updatedTask = prompt("Edit your task:", task.name);

            if (updatedTask === null || updatedTask.trim() === "") return;

            const updatedPriority = prompt(
                "Choose priority: High, Medium or Low",
                task.priority
            );

            if (updatedPriority === null) return;

            const priority = updatedPriority.trim().toLowerCase();

            if (!["high", "medium", "low"].includes(priority)) {
                alert("Please enter High, Medium or Low!");
                return;
            }

            // Edit category

            const updatedCategory = prompt(
                "Choose category: College, Personal, Work or Other",
                task.category || "Personal"
            );

            if (updatedCategory === null) return;

            const categoryValue = updatedCategory.trim().toLowerCase();

            const validCategories = [
                "college",
                "personal",
                "work",
                "other"
            ];

            if (!validCategories.includes(categoryValue)) {
                alert("Please enter College, Personal, Work or Other!");
                return;
            }

            const categoryName =
                categoryValue.charAt(0).toUpperCase() +
                categoryValue.slice(1);

            const updatedDate = prompt(
                "Enter reminder date (YYYY-MM-DD), or leave empty to remove it:",
                task.reminderDate || ""
            );

            if (updatedDate === null) return;

            const updatedTime = prompt(
                "Enter reminder time (HH:MM), or leave empty to remove it:",
                task.reminderTime || ""
            );

            if (updatedTime === null) return;

            if ((updatedDate && !updatedTime) ||
                (!updatedDate && updatedTime)) {

                alert("Please enter both reminder date and time, or leave both empty!");
                return;
            }

            if (updatedDate && updatedTime) {

                const validDateFormat =
                    /^\d{4}-\d{2}-\d{2}$/.test(updatedDate);

                const validTimeFormat =
                    /^([01]\d|2[0-3]):[0-5]\d$/.test(updatedTime);

                let validActualDate = false;

                if (validDateFormat) {
                    const parts = updatedDate.split("-").map(Number);

                    const year = parts[0];
                    const month = parts[1];
                    const day = parts[2];

                    const checkDate = new Date(year, month - 1, day);

                    validActualDate =
                        checkDate.getFullYear() === year &&
                        checkDate.getMonth() === month - 1 &&
                        checkDate.getDate() === day;
                }

                const newReminder =
                    new Date(updatedDate + "T" + updatedTime);

                if (
                    !validDateFormat ||
                    !validTimeFormat ||
                    !validActualDate ||
                    isNaN(newReminder.getTime()) ||
                    newReminder <= new Date()
                ) {
                    alert("Please enter a valid future date and time!");
                    return;
                }
            }

            tasks[index].name = updatedTask.trim();

            tasks[index].priority =
                priority.charAt(0).toUpperCase() + priority.slice(1);

            tasks[index].category = categoryName;
            tasks[index].reminderDate = updatedDate;
            tasks[index].reminderTime = updatedTime;
            tasks[index].reminderSent = false;

            saveTasks();
            displayTasks();

            alert("Task and reminder updated successfully!");
        });

        // DELETE TASK

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {
            tasks.splice(index, 1);
            saveTasks();
            displayTasks();
        });

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(priorityLabel);
        li.appendChild(categoryLabel);
        li.appendChild(reminderLabel);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    if (displayedTasks.length === 0) {
        const message = document.createElement("li");
        message.textContent = "No matching tasks found!";
        taskList.appendChild(message);
    }

    updateSummary();
    updateWeeklySummary();
    updateStreak();
    updateCelebration();
    renderCalendar();
    displayUpcomingReminders();
}


// ======================================
// FILTER, SORT AND SEARCH
// ======================================

taskFilter.addEventListener("change", displayTasks);
categoryFilter.addEventListener("change", displayTasks);
taskSort.addEventListener("change", displayTasks);
searchTask.addEventListener("input", displayTasks);


// ======================================
// ADD TASK
// ======================================

function addTask() {
    const task = taskInput.value.trim();
    const priority = taskPriority.value;
    const category = taskCategory.value;
    const date = taskDate.value;
    const time = taskTime.value;

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    if ((date && !time) || (!date && time)) {
        alert("Please select both reminder date and time!");
        return;
    }

    if (date && time) {
        const reminderDate = new Date(date + "T" + time);

        if (reminderDate <= new Date()) {
            alert("Please select a future reminder time!");
            return;
        }

        requestNotificationPermission();
    }

    tasks.push({
        name: task,
        completed: false,
        priority: priority,
        category: category,
        reminderDate: date,
        reminderTime: time,
        reminderSent: false
    });

    saveTasks();

    taskFilter.value = "all";
    categoryFilter.value = "all";
    taskSort.value = "recent";

    displayTasks();

    taskInput.value = "";
    taskCategory.value = "Personal";
    taskDate.value = "";
    taskTime.value = "";

    taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});


// ======================================
// CALENDAR VIEW
// ======================================

function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    monthYear.textContent = currentCalendarDate.toLocaleString(
        "default",
        { month: "long", year: "numeric" }
    );

    calendarGrid.innerHTML = "";

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    days.forEach(function(day) {
        const div = document.createElement("div");
        div.textContent = day;
        div.className = "day-name";
        calendarGrid.appendChild(div);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendarGrid.appendChild(empty);
    }

    for (let i = 1; i <= totalDays; i++) {
        const date = new Date(year, month, i);
        const dateKey = "tasks-" + date.toDateString();

        const saved = localStorage.getItem(dateKey);
        let completed = 0;

        if (saved !== null) {
            const dailyTasks = JSON.parse(saved);

            completed = dailyTasks.filter(function(task) {
                return task.completed;
            }).length;
        }

        const button = document.createElement("button");
        button.textContent = i;
        button.className = "calendar-day";

        if (completed > 0) {
            button.classList.add("completed-day");
        }

        if (date.toDateString() === new Date().toDateString()) {
            button.classList.add("today");
        }

        button.addEventListener("click", function() {
            calendarMessage.textContent =
                completed + " completed task(s) on " +
                date.toDateString();
        });

        calendarGrid.appendChild(button);
    }
}


// ======================================
// PREVIOUS / NEXT MONTH
// ======================================

document.getElementById("prevMonth").addEventListener("click", function() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", function() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
});


// ======================================
// EXPORT TASKS TO CSV
// ======================================

function exportTasks() {
    if (tasks.length === 0) {
        alert("No tasks to export!");
        return;
    }

    const csvRows = [
        [
            "Task Name",
            "Priority",
            "Category",
            "Status",
            "Reminder Date",
            "Reminder Time"
        ]
    ];

    tasks.forEach(function(task) {
        csvRows.push([
            task.name,
            task.priority || "Medium",
            task.category || "Personal",
            task.completed ? "Completed" : "Pending",
            task.reminderDate || "",
            task.reminderTime || ""
        ]);
    });

    const csvContent = csvRows.map(function(row) {
        return row.map(function(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(",");
    }).join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "DayTrack-Tasks.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

exportBtn.addEventListener("click", exportTasks);


// ======================================
// BROWSER NOTIFICATIONS
// ======================================

function requestNotificationPermission() {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        Notification.requestPermission();
    }
}


// ======================================
// CHECK ALL REMINDERS
// ======================================

function checkReminders() {
    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const now = new Date();
    const allTasks = getAllStoredTasks();

    const changedKeys = new Set();

    allTasks.forEach(function(item) {
        const task = item.task;

        if (
            task.reminderDate &&
            task.reminderTime &&
            !task.completed &&
            !task.reminderSent
        ) {
            const reminderDate = new Date(
                task.reminderDate + "T" + task.reminderTime
            );

            if (
                !isNaN(reminderDate.getTime()) &&
                reminderDate <= now
            ) {
                new Notification("DayTrack Reminder 🔔", {
                    body: "Time to complete: " + task.name
                });

                task.reminderSent = true;
                changedKeys.add(item.storageKey);
            }
        }
    });

    // Save updated reminder status

    changedKeys.forEach(function(key) {
        const updatedTasks = allTasks
            .filter(function(item) {
                return item.storageKey === key;
            })
            .map(function(item) {
                return item.task;
            });

        localStorage.setItem(key, JSON.stringify(updatedTasks));
    });

    if (changedKeys.size > 0) {
        displayUpcomingReminders();
    }
}

setInterval(checkReminders, 1000);


// ======================================
// PAGE NAVIGATION
// ======================================

const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");

navButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        navButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        pages.forEach(function(page) {
            page.classList.remove("active");
        });

        button.classList.add("active");

        const pageId = button.getAttribute("data-page");

        document.getElementById(pageId).classList.add("active");

    });

});


// ======================================
// INITIAL DISPLAY
// ======================================

displayTasks();
checkReminders();


// ======================================
// POMODORO FOCUS TIMER
// ======================================

// HTML Elements

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");

const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

const focusModeBtn = document.getElementById("focusModeBtn");
const breakModeBtn = document.getElementById("breakModeBtn");

const sessionCount = document.getElementById("sessionCount");

// Custom Timer Elements

const customFocusTime = document.getElementById("customFocusTime");
const customBreakTime = document.getElementById("customBreakTime");
const applyTimerSettingsBtn = document.getElementById("applyTimerSettingsBtn");
const timerSettingsMessage = document.getElementById("timerSettingsMessage");

// Timer Settings from LocalStorage

let focusDuration = Number(localStorage.getItem("focusDuration")) || 25;
let breakDuration = Number(localStorage.getItem("breakDuration")) || 5;

// Display saved settings in input boxes

customFocusTime.value = focusDuration;
customBreakTime.value = breakDuration;

// Timer Variables

let timerInterval = null;
let currentMode = "focus";
let timeLeft = focusDuration * 60;

let completedSessions = Number(
    localStorage.getItem("pomodoroSessions")
) || 0;

// Display Completed Sessions

sessionCount.textContent = completedSessions;


// ======================================
// UPDATE TIMER BUTTON LABELS
// ======================================

function updateTimerButtonLabels() {

    focusModeBtn.textContent =
        "🎯 Focus (" + focusDuration + " min)";

    breakModeBtn.textContent =
        "☕ Break (" + breakDuration + " min)";
}


// ======================================
// DISPLAY TIMER
// ======================================

function updateTimerDisplay() {

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}


// ======================================
// START TIMER
// ======================================

function startTimer() {

    if (timerInterval !== null) {
        return;
    }

    timerStatus.textContent =
        currentMode === "focus"
            ? "🔥 Stay Focused!"
            : "☕ Enjoy Your Break!";

    timerInterval = setInterval(function() {

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);
            timerInterval = null;

            if (currentMode === "focus") {

                completedSessions++;

                localStorage.setItem(
                    "pomodoroSessions",
                    completedSessions
                );

                sessionCount.textContent = completedSessions;

                alert("🎉 Focus session completed! Time for a break.");

                switchMode("break");

            } else {

                alert("☕ Break completed! Ready to focus again?");

                switchMode("focus");
            }
        }

    }, 1000);
}


// ======================================
// PAUSE TIMER
// ======================================

function pauseTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    timerStatus.textContent = "⏸ Timer Paused";
}


// ======================================
// RESET TIMER
// ======================================

function resetTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    timeLeft = currentMode === "focus"
        ? focusDuration * 60
        : breakDuration * 60;

    timerStatus.textContent =
        currentMode === "focus"
            ? "Ready to Focus!"
            : "Ready for a Break!";

    updateTimerDisplay();
}


// ======================================
// SWITCH BETWEEN FOCUS AND BREAK
// ======================================

function switchMode(mode) {

    clearInterval(timerInterval);
    timerInterval = null;

    currentMode = mode;

    if (mode === "focus") {

        timeLeft = focusDuration * 60;

        focusModeBtn.classList.add("active");
        breakModeBtn.classList.remove("active");

        timerStatus.textContent = "Ready to Focus!";

    } else {

        timeLeft = breakDuration * 60;

        breakModeBtn.classList.add("active");
        focusModeBtn.classList.remove("active");

        timerStatus.textContent = "Ready for a Break!";
    }

    updateTimerDisplay();
}


// ======================================
// APPLY CUSTOM TIMER SETTINGS
// ======================================

function applyTimerSettings() {

    const newFocusTime = Number(customFocusTime.value);
    const newBreakTime = Number(customBreakTime.value);

    if (
        customFocusTime.value.trim() === "" ||
        customBreakTime.value.trim() === "" ||
        !Number.isInteger(newFocusTime) ||
        !Number.isInteger(newBreakTime) ||
        newFocusTime < 1 ||
        newFocusTime > 180 ||
        newBreakTime < 1 ||
        newBreakTime > 60
    ) {

        timerSettingsMessage.textContent =
            "Please enter valid times. Focus: 1–180, Break: 1–60 minutes.";

        timerSettingsMessage.style.color = "red";

        return;
    }

    focusDuration = newFocusTime;
    breakDuration = newBreakTime;

    localStorage.setItem("focusDuration", focusDuration);
    localStorage.setItem("breakDuration", breakDuration);

    // Update Focus and Break button labels

    updateTimerButtonLabels();

    // Restart current mode with the new duration

    resetTimer();

    timerSettingsMessage.textContent =
        "✅ Timer settings saved successfully!";

    timerSettingsMessage.style.color = "green";
}


// ======================================
// BUTTON EVENTS
// ======================================

startTimerBtn.addEventListener("click", startTimer);

pauseTimerBtn.addEventListener("click", pauseTimer);

resetTimerBtn.addEventListener("click", resetTimer);

focusModeBtn.addEventListener("click", function() {
    switchMode("focus");
});

breakModeBtn.addEventListener("click", function() {
    switchMode("break");
});

applyTimerSettingsBtn.addEventListener("click", applyTimerSettings);


// ======================================
// INITIAL TIMER DISPLAY
// ======================================

updateTimerDisplay();
updateTimerButtonLabels();
