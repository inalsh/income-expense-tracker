// ===== Elements and data =====
const form = document.getElementById("transaction-form");
const list = document.getElementById("transaction-list");
 
// Load saved transactions (or start with an empty array)
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
 
let chart = null;
 
// ===== Save to localStorage =====
function save() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
 
// ===== Display the list =====
function render() {
    list.innerHTML = "";
 
    transactions.forEach(function (t) {
        const li = document.createElement("li");
        li.classList.add(t.type);
        li.textContent = t.description + " : " + t.amount.toFixed(2) + "€";
 
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "✕";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.addEventListener("click", function () {
            deleteTransaction(t.id);
        });
 
        li.appendChild(deleteBtn);
        list.appendChild(li);
    });
}
 
// ===== Update the 3 summary cards =====
function updateTotals() {
    let income = 0;
    let expenses = 0;
 
    transactions.forEach(function (t) {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expenses += t.amount;
        }
    });
 
    const balance = income - expenses;
 
    document.getElementById("income").textContent = income.toFixed(2) + "€";
    document.getElementById("expenses").textContent = expenses.toFixed(2) + "€";
    document.getElementById("balance").textContent = balance.toFixed(2) + "€";
}
 
// ===== Doughnut chart: expenses by category =====
function updateChart() {
    const totals = {};
 
    transactions.forEach(function (t) {
        if (t.type === "expense") {
            totals[t.category] = (totals[t.category] || 0) + t.amount;
        }
    });
 
    const labels = Object.keys(totals);
    const data = Object.values(totals);
 
    // Destroy the old chart before drawing a new one
    if (chart) {
        chart.destroy();
    }
 
    chart = new Chart(document.getElementById("chart"), {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ["#ef476f", "#4361ee", "#ffd166", "#2ec4b6", "#8338ec", "#adb5bd"]
            }]
        },
        options: {
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}
 
// ===== Refresh everything =====
function refresh() {
    render();
    updateTotals();
    updateChart();
}
 
// ===== Delete a transaction =====
function deleteTransaction(id) {
    transactions = transactions.filter(function (t) {
        return t.id !== id;
    });
    save();
    refresh();
}
 
// ===== Add a transaction =====
form.addEventListener("submit", function (e) {
    e.preventDefault();
 
    const transaction = {
        id: Date.now(),
        description: document.getElementById("description").value.trim(),
        amount: parseFloat(document.getElementById("amount").value),
        date: document.getElementById("date").value,
        category: document.getElementById("category").value,
        type: document.getElementById("type").value
    };
 
    transactions.push(transaction);
    save();
    refresh();
    form.reset();
});
 
// ===== Display saved data when the page opens =====
refresh();
 