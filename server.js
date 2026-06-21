const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 22000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = "data.json";

// Load expenses
function loadExpenses() {
    try {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        return JSON.parse(data);
    }
     catch {
        return [];
    }
}

// Save expenses
function saveExpenses(expenses) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(expenses, null, 2)
    );
}

// Get all expenses
app.get("/expenses", (req, res) => {
    res.json(loadExpenses());
});

// Add expense
app.post("/expenses", (req, res) => {

    const expenses = loadExpenses();

    const newExpense = {
        id: Date.now(),
        ...req.body
    };

    expenses.push(newExpense);

    saveExpenses(expenses);

    res.json(newExpense);
});

// Edit expense
app.put("/expenses/:id", (req, res) => {

    const expenses = loadExpenses();

    const id = Number(req.params.id);

    const index = expenses.findIndex(
        e => e.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Expense not found"
        });
    }

    expenses[index] = {
        ...expenses[index],
        ...req.body
    };

    saveExpenses(expenses);

    res.json(expenses[index]);
});

// Delete expense
app.delete("/expenses/:id", (req, res) => {

    let expenses = loadExpenses();

    const id = Number(req.params.id);

    expenses = expenses.filter(
        e => e.id !== id
    );

    saveExpenses(expenses);

    res.json({
        message: "Deleted Successfully"
    });
});

// Reset all
app.delete("/reset", (req, res) => {

    saveExpenses([]);

    res.json({
        message: "All Expenses Deleted"
    });
});
app.listen(22000, () => {
    console.log("Server running on http://localhost:22000");
});