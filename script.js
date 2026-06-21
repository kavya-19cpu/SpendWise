// ===============================
// CHECK LOGIN
// ===============================

const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
    window.location.href = "login.html";
}

// ===============================
// LOAD USER EXPENSES
// ===============================

let expenses =
    JSON.parse(
        localStorage.getItem(
            "expenses_" + currentUser.username
        )
    ) || [];

let editId = null;

// ===============================
// PAGE LOAD
// ===============================

window.onload = function () {

    const welcome =
        document.getElementById("welcomeUser");

    if (welcome) {
        welcome.innerHTML =
            "👋 Welcome, " +
            currentUser.name;
    }

    displayExpenses();
    checkBudget();

    const budgetInput =
        document.getElementById("budget");

    if (budgetInput) {
        budgetInput.addEventListener(
            "input",
            checkBudget
        );
    }
};

// ===============================
// SAVE EXPENSES
// ===============================

function saveExpenses() {

    localStorage.setItem(
        "expenses_" + currentUser.username,
        JSON.stringify(expenses)
    );
}

// ===============================
// ADD / UPDATE EXPENSE
// ===============================

function addExpense() {

    const title =
        document.getElementById("title")
        .value.trim();

    const amount =
        document.getElementById("amount")
        .value;

    const category =
        document.getElementById("category")
        .value;

    const expenseDate =
        document.getElementById("expenseDate")
        .value;

    const error =
        document.getElementById("titleError");

    error.innerHTML = "";

    const regex =
        /^[A-Za-z ]+$/;

    if (!regex.test(title)) {

        error.innerHTML =
            "Only letters and spaces allowed";

        return;
    }

    if (amount <= 0) {

        alert("Enter valid amount");
        return;
    }

    if (!expenseDate) {

        alert("Select date");
        return;
    }

    if (editId) {

        const index =
            expenses.findIndex(
                e => e.id === editId
            );

        expenses[index] = {

            ...expenses[index],

            title,

            amount:
                Number(amount),

            category,

            date:
                expenseDate
        };

        editId = null;

    } else {

        expenses.push({

            id: Date.now(),

            title,

            amount:
                Number(amount),

            category,

            date:
                expenseDate
        });
    }

    saveExpenses();

    displayExpenses();

    document.getElementById("title")
        .value = "";

    document.getElementById("amount")
        .value = "";

    document.getElementById("expenseDate")
        .value = "";

    checkBudget();
}

// ===============================
// EDIT
// ===============================

function editExpense(id) {

    const expense =
        expenses.find(
            e => e.id === id
        );

    if (!expense) return;

    document.getElementById("title")
        .value = expense.title;

    document.getElementById("amount")
        .value = expense.amount;

    document.getElementById("category")
        .value = expense.category;

    document.getElementById("expenseDate")
        .value = expense.date;

    editId = id;
}

// ===============================
// DELETE
// ===============================

function deleteExpense(id) {

    if (!confirm(
        "Delete this expense?"
    )) {
        return;
    }

    expenses =
        expenses.filter(
            e => e.id !== id
        );

    saveExpenses();

    displayExpenses();

    checkBudget();
}

// ===============================
// DISPLAY EXPENSES
// ===============================

function displayExpenses() {

    const list =
        document.getElementById("list");

    if (!list) return;

    list.innerHTML = "";

    const sortedExpenses =
        [...expenses].sort(
            (a, b) =>
                new Date(b.date)
                -
                new Date(a.date)
        );

    sortedExpenses.forEach(exp => {

        const li =
            document.createElement("li");

        li.innerHTML = `

            <b>${exp.title}</b><br>

            ₹${exp.amount}<br>

            ${exp.category}<br>

            ${exp.date}<br><br>

            <button onclick="editExpense(${exp.id})">
            ✏️ Edit
            </button>

            <button onclick="deleteExpense(${exp.id})">
            ❌ Delete
            </button>

        `;

        list.appendChild(li);
    });
}

// ===============================
// RESET ALL
// ===============================

function resetData() {

    if (
        confirm(
            "Delete all expenses?"
        )
    ) {

        expenses = [];

        saveExpenses();

        displayExpenses();

        const result =
            document.getElementById(
                "monthResult"
            );

        const monthList =
            document.getElementById(
                "monthExpenseList"
            );

        if (result)
            result.innerHTML = "";

        if (monthList)
            monthList.innerHTML = "";

        checkBudget();
    }
}

// ===============================
// SEARCH + FILTER
// ===============================

function applyFilters() {

    const search =
        document.getElementById(
            "searchTitle"
        ).value.toLowerCase();

    const category =
        document.getElementById(
            "filterCategory"
        ).value;

    const list =
        document.getElementById("list");

    list.innerHTML = "";

    expenses

        .filter(exp =>

            exp.title
                .toLowerCase()
                .includes(search)

            &&

            (
                category === "All"
                ||
                exp.category === category
            )
        )

        .forEach(exp => {

            const li =
                document.createElement("li");

            li.innerHTML = `

                <b>${exp.title}</b><br>

                ₹${exp.amount}<br>

                ${exp.category}<br>

                ${exp.date}<br><br>

                <button onclick="editExpense(${exp.id})">
                ✏️ Edit
                </button>

                <button onclick="deleteExpense(${exp.id})">
                ❌ Delete
                </button>

            `;

            list.appendChild(li);
        });
}

// ===============================
// BUDGET ALERT
// ===============================

function checkBudget() {

    const budget =
        Number(
            document.getElementById(
                "budget"
            )?.value
        );

    const alertBox =
        document.getElementById(
            "budgetAlert"
        );

    if (!alertBox) return;

    if (!budget) {

        alertBox.innerHTML = "";
        return;
    }

    const monthlyTotals = {};

    expenses.forEach(exp => {

        const month =
            exp.date.substring(0, 7);

        monthlyTotals[month] =
            (monthlyTotals[month] || 0)
            + exp.amount;
    });

    let msg = "";

    for (let month in monthlyTotals) {

        if (
            monthlyTotals[month]
            >
            budget
        ) {

            msg +=

                `⚠ ${month}
                Over Budget by ₹
                ${
                monthlyTotals[month]
                -
                budget
                }
                <br>`;
        }
    }

    alertBox.innerHTML = msg;
}

// ===============================
// MONTHLY REPORT
// ===============================

function monthlyReport() {

    const month =
        document.getElementById(
            "monthFilter"
        ).value;

    const result =
        document.getElementById(
            "monthResult"
        );

    const list =
        document.getElementById(
            "monthExpenseList"
        );

    if (!month) {

        alert("Select month");
        return;
    }

    list.innerHTML = "";

    let total = 0;

    expenses.forEach(exp => {

        if (
            exp.date &&
            exp.date.startsWith(month)
        ) {

            total += exp.amount;

            const li =
                document.createElement("li");

            li.innerHTML =

                `${exp.title}
                - ₹${exp.amount}
                (${exp.category})`;

            list.appendChild(li);
        }
    });

    const monthName =
        new Date(
            month + "-01"
        ).toLocaleString(
            "default",
            {
                month: "long",
                year: "numeric"
            }
        );

    result.innerHTML = `

        <h3>
        📅 ${monthName}
        </h3>

        <b>
        Total Spending:
        ₹${total}
        </b>

    `;
}

// ===============================
// ANALYTICS PAGE
// ===============================

function goToAnalysis() {

    window.location.href =
        "analysis.html";
}

// ===============================
// LOGOUT
// ===============================

function logout() {

    localStorage.removeItem(
        "currentUser"
    );

    window.location.href =
        "login.html";
}