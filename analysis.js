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

let pieChart;
let barChart;

// ===============================
// INITIAL LOAD
// ===============================

window.onload = function () {

    loadDashboard();
    updateCharts();
};

// ===============================
// DASHBOARD CARDS
// ===============================

function loadDashboard() {

    let total = 0;
    let high = 0;
    let low = Infinity;

    expenses.forEach(exp => {

        total += Number(exp.amount);

        high = Math.max(
            high,
            Number(exp.amount)
        );

        low = Math.min(
            low,
            Number(exp.amount)
        );
    });

    document.getElementById("total").innerText =
        total;

    document.getElementById("high").innerText =
        high;

    document.getElementById("low").innerText =
        low === Infinity ? 0 : low;

    document.getElementById("transactions").innerText =
        expenses.length;
}

// ===============================
// SHOW ALL MONTHS
// ===============================

function showAllData() {

    document.getElementById("chartMonth").value = "";

    updateCharts();
}

// ===============================
// UPDATE CHARTS
// ===============================

function updateCharts() {

    const selectedMonth =
        document.getElementById("chartMonth").value;

    let filteredExpenses = expenses;

    if (selectedMonth) {

        filteredExpenses =
            expenses.filter(exp =>
                exp.date &&
                exp.date.startsWith(selectedMonth)
            );
    }

    createPieChart(filteredExpenses);

    createBarChart();

    createMonthlySummary(selectedMonth);
}

// ===============================
// PIE CHART
// ===============================

function createPieChart(data) {

    const categoryTotals = {};

    data.forEach(exp => {

        categoryTotals[exp.category] =
            (categoryTotals[exp.category] || 0)
            + Number(exp.amount);
    });

    const labels =
        Object.keys(categoryTotals);

    const values =
        Object.values(categoryTotals);

    const colors = [

        "#1E88E5",
        "#43A047",
        "#FFA726",
        "#e21d1a",
        "#8E24AA",
        "#EC407A",
        "#1434e4",
        "#FFCA28",
        "#011e08"
    ];

    if (pieChart) {
        pieChart.destroy();
    }

    pieChart = new Chart(

        document.getElementById("pieChart"),

        {
            type: "pie",

            data: {

                labels: labels,

                datasets: [{
                    data: values,
                    backgroundColor: colors
                }]
            },

            options: {
                responsive: true
            }
        }
    );
}

// ===============================
// BAR CHART
// ===============================

function createBarChart() {

    const monthlyTotals = {};

    expenses.forEach(exp => {

        if (!exp.date) return;

        const month =
            exp.date.substring(0, 7);

        monthlyTotals[month] =
            (monthlyTotals[month] || 0)
            + Number(exp.amount);
    });

    if (barChart) {
        barChart.destroy();
    }

    barChart = new Chart(

        document.getElementById("barChart"),

        {
            type: "bar",

            data: {

                labels:
                    Object.keys(monthlyTotals),

                datasets: [{

                    label:
                        "Monthly Expenses",

                    data:
                        Object.values(monthlyTotals),

                    backgroundColor:
                        "#1E88E5",

                    borderColor:
                        "#1565C0",

                    borderWidth: 1
                }]
            },

            options: {

                responsive: true,

                scales: {

                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );
}

// ===============================
// MONTHLY SUMMARY
// ===============================

function createMonthlySummary(selectedMonth) {

    const summary =
        document.getElementById(
            "monthlySummary"
        );

    summary.innerHTML = "";

    const grouped = {};

    expenses.forEach(exp => {

        if (!exp.date) return;

        const month =
            exp.date.substring(0, 7);

        if (
            selectedMonth &&
            month !== selectedMonth
        ) {
            return;
        }

        if (!grouped[month]) {
            grouped[month] = [];
        }

        grouped[month].push(exp);
    });

    const sortedMonths =
        Object.keys(grouped).sort();

    sortedMonths.forEach(month => {

        let total = 0;

        const dateObj =
            new Date(month + "-01");

        const monthName =
            dateObj.toLocaleString(
                "default",
                {
                    month: "long",
                    year: "numeric"
                }
            );

        let html = `
            <h3>📅 ${monthName}</h3>
            <ul>
        `;

        grouped[month].forEach(exp => {

            total += Number(exp.amount);

            html += `
                <li>
                    <b>${exp.title}</b>
                    - ₹${exp.amount}
                    (${exp.category})
                </li>
            `;
        });

        html += `
            </ul>

            <b>Total Spending:
            ₹${total}</b>

            <hr>
        `;

        summary.innerHTML += html;
    });

    if (summary.innerHTML === "") {

        summary.innerHTML =
            "<p>No expenses found.</p>";
    }
}