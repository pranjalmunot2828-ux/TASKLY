// =====================================
// TASKLY - SMART TASK MANAGER
// =====================================


// 1. SELECT HTML ELEMENTS
// SUPABASE CONNECTION

// TASKLY - SUPABASE CONNECTION

const SUPABASE_URL = "https://rtpxpvvipfxgipvqbcij.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "PASTE_YOUR_PUBLISHABLE_KEY_HERE";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("TASKLY connected to Supabase!");
const taskList = document.getElementById("taskList");
const allTaskList = document.getElementById("allTaskList");
const calendarList = document.getElementById("calendarList");

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const taskName = document.getElementById("taskName");
const taskDescription = document.getElementById("taskDescription");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");


// 2. LOAD SAVED TASKS

let tasks = [];

try {
    const savedTasks = localStorage.getItem("tasklyTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}

let editingTaskId = null;


// 3. SAVE TASKS

function saveTasks() {

    localStorage.setItem("tasklyTasks", JSON.stringify(tasks));

}


// 4. OPEN AND CLOSE TASK FORM

function openForm() {

    editingTaskId = null;

    taskForm.reset();

    document.getElementById("modalTitle").textContent = "Add New Task";

    taskModal.classList.remove("hidden");

    taskName.focus();

}


function closeForm() {

    taskModal.classList.add("hidden");

}


document.getElementById("openTaskForm").addEventListener("click", openForm);

document.getElementById("openTaskForm2").addEventListener("click", openForm);

document.getElementById("closeModal").addEventListener("click", closeForm);


taskModal.addEventListener("click", function(event) {

    if (event.target === taskModal) {
        closeForm();
    }

});


// 5. ADD AND EDIT TASKS

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskName.value.trim();

    if (!name) return;

    if (editingTaskId !== null) {

        const task = tasks.find(t => t.id === editingTaskId);

        if (task) {

            task.name = name;
            task.description = taskDescription.value.trim();
            task.category = taskCategory.value;
            task.priority = taskPriority.value;
            task.date = taskDate.value;

        }

    } else {

        const newTask = {

            id: Date.now(),

            name: name,

            description: taskDescription.value.trim(),

            category: taskCategory.value,

            priority: taskPriority.value,

            date: taskDate.value,

            completed: false

        };

        tasks.push(newTask);

    }

    saveTasks();

    renderEverything();

    closeForm();

});


// 6. EDIT TASK

function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingTaskId = id;

    taskName.value = task.name;
    taskDescription.value = task.description || "";
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDate.value = task.date || "";

    document.getElementById("modalTitle").textContent = "Edit Task";

    taskModal.classList.remove("hidden");

}


// 7. DELETE TASK

function deleteTask(id) {

    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderEverything();

}


// 8. COMPLETE TASK

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();

    renderEverything();

}


// 9. CREATE TASK CARD

function createTaskCard(task) {

    const card = document.createElement("div");

    card.className = "task-card";

    if (task.completed) {
        card.classList.add("completed");
    }

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", function() {
        toggleTask(task.id);
    });


    const info = document.createElement("div");

    info.className = "task-info";

    const title = document.createElement("h3");

    title.textContent = task.name;

    const description = document.createElement("p");

    description.textContent =
        (task.description || "No description") +
        (task.date ? " • Due: " + task.date : " • No deadline");


    info.appendChild(title);
    info.appendChild(description);


    const category = document.createElement("span");

    category.className = "tag category-tag";
    category.textContent = task.category;


    const priority = document.createElement("span");

    priority.className = "tag priority-" + task.priority;
    priority.textContent = task.priority;


    const actions = document.createElement("div");

    actions.className = "task-actions";


    const editButton = document.createElement("button");

    editButton.className = "edit-btn";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", function() {
        editTask(task.id);
    });


    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {
        deleteTask(task.id);
    });


    actions.appendChild(editButton);
    actions.appendChild(deleteButton);


    card.appendChild(checkbox);
    card.appendChild(info);
    card.appendChild(category);
    card.appendChild(priority);
    card.appendChild(actions);


    return card;

}


// 10. DISPLAY TASKS

function displayTasks(container, taskArray) {

    container.innerHTML = "";

    if (taskArray.length === 0) {

        container.innerHTML =
            '<div class="empty-message">No tasks found. Add a new task to get started! ✨</div>';

        return;

    }

    taskArray.forEach(task => {

        container.appendChild(createTaskCard(task));

    });

}


// 11. SEARCH AND FILTER

function getFilteredTasks() {

    const search =
        document.getElementById("searchInput").value.toLowerCase();

    const category =
        document.getElementById("categoryFilter").value;

    const status =
        document.getElementById("statusFilter").value;


    return tasks.filter(task => {

        const matchesSearch =
            task.name.toLowerCase().includes(search) ||
            (task.description || "").toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || task.category === category;

        const matchesStatus =
            status === "All" ||
            (status === "Completed" && task.completed) ||
            (status === "Pending" && !task.completed);

        return matchesSearch && matchesCategory && matchesStatus;

    });

}


document.getElementById("searchInput").addEventListener("input", renderEverything);

document.getElementById("categoryFilter").addEventListener("change", renderEverything);

document.getElementById("statusFilter").addEventListener("change", renderEverything);


// 12. UPDATE STATISTICS AND PROGRESS

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(t => t.completed).length;

    const pending = total - completed;

    const today = new Date().toISOString().slice(0, 10);

    const overdue = tasks.filter(t =>
        !t.completed && t.date && t.date < today
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("overdueTasks").textContent = overdue;

    document.getElementById("progressText").textContent =
        percentage + "% Completed";

    document.getElementById("progressCircle").textContent =
        percentage + "%";

}


// 13. CALENDAR VIEW

function renderCalendar() {

    calendarList.innerHTML = "";

    const upcomingTasks = tasks
        .filter(t => t.date && !t.completed)
        .sort((a, b) => a.date.localeCompare(b.date));

    if (upcomingTasks.length === 0) {

        calendarList.innerHTML =
            '<div class="empty-message">No upcoming deadlines. Enjoy your free time! 🎉</div>';

        return;

    }

    upcomingTasks.forEach(task => {

        const item = document.createElement("div");

        item.className = "calendar-item";

        const heading = document.createElement("h3");

        heading.textContent = task.name;

        const details = document.createElement("p");

        details.textContent =
            "Due: " + task.date +
            " | Category: " + task.category +
            " | Priority: " + task.priority;

        item.appendChild(heading);
        item.appendChild(details);

        calendarList.appendChild(item);

    });

}


// 14. NAVIGATION

function changeView(viewName) {

    document.querySelectorAll(".view").forEach(view => {

        view.classList.add("hidden");

    });

    document.getElementById(viewName + "View").classList.remove("hidden");

    document.querySelectorAll(".nav-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );

    });

    const titles = {
        dashboard: "Dashboard",
        tasks: "My Tasks",
        calendar: "Calendar"
    };

    document.getElementById("pageTitle").textContent =
        titles[viewName];

}


document.querySelectorAll("[data-view]").forEach(button => {

    button.addEventListener("click", function() {

        changeView(this.dataset.view);

    });

});


// 15. UPDATE EVERYTHING

function renderEverything() {

    updateStatistics();

    const filteredTasks = getFilteredTasks();

    displayTasks(taskList, filteredTasks);

    displayTasks(allTaskList, tasks);

    renderCalendar();

}


// 16. GREETING AND DATE

function updateGreeting() {

    const hour = new Date().getHours();

    let greeting = "Good Evening!";

    if (hour < 12) {
        greeting = "Good Morning!";
    } else if (hour < 17) {
        greeting = "Good Afternoon!";
    }

    document.getElementById("greeting").textContent = greeting;

    document.getElementById("todayDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}
let authMode = "login";

const authScreen = document.getElementById("authScreen");
const authForm = document.getElementById("authForm");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const authMessage = document.getElementById("authMessage");

document.getElementById("loginTab").onclick = () => {
    authMode = "login";
    authName.style.display = "none";
    authSubmit.textContent = "Login";
    document.getElementById("loginTab").classList.add("active");
    document.getElementById("signupTab").classList.remove("active");
};

document.getElementById("signupTab").onclick = () => {
    authMode = "signup";
    authName.style.display = "block";
    authSubmit.textContent = "Create Account";
    document.getElementById("signupTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");
};

authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    authMessage.textContent = "Please wait...";
    authSubmit.disabled = true;

    try {
        let result;

        if (authMode === "signup") {
            result = await supabaseClient.auth.signUp({
                email: authEmail.value,
                password: authPassword.value,
                options: {
                    data: { full_name: authName.value },
                    emailRedirectTo: window.location.origin
                }
            });
        } else {
            result = await supabaseClient.auth.signInWithPassword({
                email: authEmail.value,
                password: authPassword.value
            });
        }

        if (result.error) throw result.error;

        if (authMode === "signup" && !result.data.session) {
            authMessage.textContent =
                "Account created! Check your email to confirm your account.";
            return;
        }

        authMessage.textContent = "Login successful!";
        location.reload();

    } catch (error) {
        authMessage.textContent = error.message;
    } finally {
        authSubmit.disabled = false;
    }
});

async function checkAuthentication() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (data.session) {
        authScreen.style.display = "none";
    } else {
        authScreen.style.display = "flex";
    }
}

checkAuthentication();

supabaseClient.auth.onAuthStateChange(() => {
    checkAuthentication();
});

// 17. START APPLICATION

updateGreeting();

renderEverything();