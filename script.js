
/* =========================================
   DAYMARK — TASK MANAGER
========================================= */

// 1. SELECT HTML ELEMENTS

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

const taskTotal = document.getElementById("task-total");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const progressMessage = document.getElementById("progress-message");

const currentDate = document.getElementById("current-date");


// 2. APPLICATION STATE

let tasks = JSON.parse(localStorage.getItem("daymark-tasks")) || [];

let currentFilter = "all";


// 3. DISPLAY TODAY'S DATE

const today = new Date();

currentDate.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// 4. SAVE TASKS IN LOCAL STORAGE

const saveTasks = () => {
    localStorage.setItem("daymark-tasks", JSON.stringify(tasks));
};


// 5. ADD A NEW TASK

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);

    saveTasks();

    taskInput.value = "";

    currentFilter = "all";

    updateActiveFilters();

    renderTasks();

    taskInput.focus();

});


// 6. RENDER TASKS ON THE PAGE

const renderTasks = () => {

    taskList.replaceChildren();

    const filteredTasks = tasks.filter((task) => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    filteredTasks.forEach((task) => {

        const taskCard = document.createElement("article");

        taskCard.className = `task-card ${task.completed ? "completed" : ""}`;

        taskCard.dataset.id = task.id;


        // Completion button

        const checkButton = document.createElement("button");

        checkButton.className = "task-check";
        checkButton.type = "button";
        checkButton.dataset.action = "toggle";
        checkButton.textContent = task.completed ? "✓" : "";

        checkButton.setAttribute(
            "aria-label",
            task.completed ? "Mark task as incomplete" : "Mark task as complete"
        );


        // Task details

        const details = document.createElement("div");

        details.className = "task-details";

        const title = document.createElement("p");

        title.className = "task-title";
        title.textContent = task.text;

        const meta = document.createElement("p");

        meta.className = "task-meta";

        meta.textContent = task.completed
            ? "Completed successfully"
            : "Ready when you are";


        details.append(title, meta);


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-task";
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.textContent = "×";

        deleteButton.setAttribute("aria-label", "Delete task");


        taskCard.append(checkButton, details, deleteButton);

        taskList.appendChild(taskCard);

    });


    // Display empty state

    emptyState.classList.toggle("hidden", filteredTasks.length > 0);

    if (filteredTasks.length === 0) {

        const emptyTitle = emptyState.querySelector("h3");
        const emptyDescription = emptyState.querySelector("p");

        if (currentFilter === "pending" && tasks.length > 0) {
            emptyTitle.textContent = "All caught up!";
            emptyDescription.textContent = "You have no tasks left in progress.";
        } else if (currentFilter === "completed" && tasks.length > 0) {
            emptyTitle.textContent = "Nothing completed yet.";
            emptyDescription.textContent = "Finish a task and it will appear here.";
        } else {
            emptyTitle.textContent = "Your space is clear.";
            emptyDescription.textContent = "Add your first task and make today count.";
        }

    }


    updateDashboard();

};


// 7. HANDLE TASK COMPLETION AND DELETION

taskList.addEventListener("click", (event) => {

    const actionButton = event.target.closest("button[data-action]");

    if (!actionButton) return;

    const taskCard = actionButton.closest(".task-card");

    if (!taskCard) return;

    const taskId = taskCard.dataset.id;

    const action = actionButton.dataset.action;


    if (action === "toggle") {

        tasks = tasks.map((task) => {

            if (task.id === taskId) {
                return {
                    ...task,
                    completed: !task.completed
                };
            }

            return task;

        });

    }


    if (action === "delete") {

        tasks = tasks.filter((task) => task.id !== taskId);

    }


    saveTasks();

    renderTasks();

});


// 8. FILTER TASKS

const filterButtons = document.querySelectorAll("[data-filter]");

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        updateActiveFilters();

        renderTasks();

    });

});


// 9. UPDATE ACTIVE FILTER STYLES

const updateActiveFilters = () => {

    filterButtons.forEach((button) => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

    });

};


// 10. UPDATE DASHBOARD AND PROGRESS

const updateDashboard = () => {

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        (task) => task.completed
    ).length;

    const pendingTasks = totalTasks - completedTasks;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);


    taskTotal.textContent = totalTasks;

    document.getElementById("all-count").textContent = totalTasks;

    document.getElementById("pending-count").textContent = pendingTasks;

    document.getElementById("completed-count").textContent = completedTasks;


    progressPercent.textContent = `${percentage}%`;

    progressFill.style.width = `${percentage}%`;


    if (totalTasks === 0) {

        progressMessage.textContent = "Your day is ready to begin.";

    } else if (percentage === 100) {

        progressMessage.textContent = "Amazing! You've completed everything.";

    } else if (percentage >= 50) {

        progressMessage.textContent = "You're making great progress!";

    } else {

        progressMessage.textContent = "Every small step counts.";

    }

};


// 11. INITIALISE THE APPLICATION

updateActiveFilters();

renderTasks();
