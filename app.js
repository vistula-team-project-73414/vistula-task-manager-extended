let config;
let editingTaskId = null;

async function loadConfig() {
    const response = await fetch("config.json");
    config = await response.json();
}

function getHeaders() {
    return {
        "apikey": config.supabasePublishableKey,
        "Authorization": `Bearer ${config.supabasePublishableKey}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    };
}

async function loadCategories() {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/categories?select=*`,
        {
            headers: getHeaders()
        }
    );

    const categories = await response.json();

    const taskCategory =
        document.getElementById("task-category");

    const filterCategory =
        document.getElementById("filter-category");

    taskCategory.innerHTML = "";
    filterCategory.innerHTML =
        `<option value="">All Categories</option>`;

    categories.forEach(category => {
        const option1 = document.createElement("option");
        option1.value = category.id;
        option1.textContent = category.name;
        taskCategory.appendChild(option1);

        const option2 = document.createElement("option");
        option2.value = category.id;
        option2.textContent = category.name;
        filterCategory.appendChild(option2);
    });
}

async function loadTasks() {

    let url =
        `${config.supabaseUrl}/rest/v1/tasks?select=*,categories(name)`;

    const categoryFilter =
        document.getElementById("filter-category").value;

    const statusFilter =
        document.getElementById("filter-status").value;

    const filters = [];

    if (categoryFilter) {
        filters.push(`category_id=eq.${categoryFilter}`);
    }

    if (statusFilter === "completed") {
        filters.push(`completed=eq.true`);
    }

    if (statusFilter === "incomplete") {
        filters.push(`completed=eq.false`);
    }

    if (filters.length > 0) {
        url += "&" + filters.join("&");
    }

    const response = await fetch(url, {
        headers: getHeaders()
    });

    const tasks = await response.json();

    const taskList =
        document.getElementById("task-list");

    taskList.innerHTML = "";

    tasks.forEach(task => {

        const item = document.createElement("div");

        item.className = "task-item";

        item.innerHTML = `
            <h3>${task.title}</h3>

            <p>${task.description || ""}</p>

            <p>
                Status:
                ${task.completed
                    ? "Completed"
                    : "Incomplete"}
            </p>

            <p>
                Category:
                ${task.categories?.name || "None"}
            </p>

            <button class="edit-btn">
                Edit
            </button>

            <button class="toggle-btn">
                ${task.completed
                    ? "Mark Incomplete"
                    : "Mark Complete"}
            </button>

            <button class="delete-btn">
                Delete
            </button>
        `;

        item.querySelector(".edit-btn")
            .addEventListener(
                "click",
                () => editTask(task)
            );

        item.querySelector(".toggle-btn")
            .addEventListener(
                "click",
                () => toggleTask(task)
            );

        item.querySelector(".delete-btn")
            .addEventListener(
                "click",
                () => deleteTask(task.id)
            );

        taskList.appendChild(item);
    });
}

async function createTask(
    title,
    description,
    categoryId
) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify([
                {
                    title,
                    description,
                    category_id: Number(categoryId),
                    completed: false
                }
            ])
        }
    );
}

async function updateTask(
    id,
    title,
    description,
    completed,
    categoryId
) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify({
                title,
                description,
                completed,
                category_id: Number(categoryId)
            })
        }
    );
}

async function toggleTask(task) {

    await updateTask(
        task.id,
        task.title,
        task.description,
        !task.completed,
        task.category_id
    );

    loadTasks();
}

async function deleteTask(id) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "DELETE",
            headers: getHeaders()
        }
    );

    loadTasks();
}

function editTask(task) {

    document.getElementById(
        "task-title"
    ).value = task.title;

    document.getElementById(
        "task-description"
    ).value = task.description || "";

    document.getElementById(
        "task-category"
    ).value = task.category_id;

    editingTaskId = task.id;
}

document
    .getElementById("task-form")
    .addEventListener(
        "submit",
        async (e) => {

            e.preventDefault();

            const title =
                document.getElementById(
                    "task-title"
                ).value;

            const description =
                document.getElementById(
                    "task-description"
                ).value;

            const categoryId =
                document.getElementById(
                    "task-category"
                ).value;

            if (editingTaskId) {

                await updateTask(
                    editingTaskId,
                    title,
                    description,
                    false,
                    categoryId
                );

                editingTaskId = null;

            } else {

                await createTask(
                    title,
                    description,
                    categoryId
                );
            }

            e.target.reset();

            loadTasks();
        }
    );

document
    .getElementById("filter-category")
    .addEventListener(
        "change",
        loadTasks
    );

document
    .getElementById("filter-status")
    .addEventListener(
        "change",
        loadTasks
    );

(async () => {

    await loadConfig();

    await loadCategories();

    await loadTasks();

})();
