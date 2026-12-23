// DadFinance Dashboard

const STORAGE_KEY = "dadFinanceTransactions";
const LOAN_KEY = "dadFinanceLoans";
const OPENING_KEY = "dadFinanceOpeningBalances";

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let loans = JSON.parse(localStorage.getItem(LOAN_KEY)) || [];
let openings = JSON.parse(localStorage.getItem(OPENING_KEY)) || {};

function money(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Current date
function localDate() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

const today = localDate();

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-LK", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// Today's transactions
const todayTransactions = transactions.filter(t => t.date === today);

let income = 0;
let serviceExpenses = 0;
let otherExpenses = 0;

todayTransactions.forEach(t => {
    if (t.type === "income") {
        income += Number(t.amount);
        serviceExpenses += Number(t.serviceCost || 0);
    } else if (t.type === "expense") {
        otherExpenses += Number(t.amount);
    }
});

document.getElementById("todayIncome").textContent = money(income);

document.getElementById("todayExpenses").textContent =
    money(serviceExpenses + otherExpenses);

document.getElementById("todayNet").textContent =
    money(income - serviceExpenses - otherExpenses);

// Weekly transactions (Monday to Sunday)
const startOfWeek = new Date();
const day = startOfWeek.getDay();

startOfWeek.setDate(startOfWeek.getDate() - (day === 0 ? 6 : day - 1));
startOfWeek.setHours(0, 0, 0, 0);

let weeklyIncome = 0;
let weeklyExpenses = 0;

transactions.forEach(t => {
    const transactionDate = new Date(t.date + "T12:00:00");

    if (transactionDate >= startOfWeek &&
        transactionDate <= new Date()) {

        if (t.type === "income") {
            weeklyIncome += Number(t.amount);
            weeklyExpenses += Number(t.serviceCost || 0);
        } else if (t.type === "expense") {
            weeklyExpenses += Number(t.amount);
        }
    }
});

document.getElementById("weeklyIncome").textContent = money(weeklyIncome);

document.getElementById("weeklyExpenses").textContent =
    money(weeklyExpenses);

document.getElementById("weeklyNet").textContent =
    money(weeklyIncome - weeklyExpenses);

// Total outstanding loans
let totalLoans = 0;

loans.forEach(loan => {
    (loan.transactions || []).forEach(t => {
        if (t.type === "borrow") {
            totalLoans += Number(t.amount);
        } else if (t.type === "repayment") {
            totalLoans -= Number(t.amount);
        }
    });
});

document.getElementById("totalLoans").textContent = money(totalLoans);

// Today's cash and bank balances
let cashBalance = 0;
let bankBalance = 0;

const opening = openings[today];

if (opening) {
    cashBalance = Number(opening.cash);
    bankBalance = Number(opening.bank);

    todayTransactions.forEach(t => {
        if (t.type === "income") {
            if (t.method === "Cash") cashBalance += Number(t.amount);
            if (t.method === "Bank") bankBalance += Number(t.amount);

            const cost = Number(t.serviceCost || 0);

            if (t.serviceCostMethod === "Bank") {
                bankBalance -= cost;
            } else {
                cashBalance -= cost;
            }

        } else if (t.type === "expense") {
            if (t.method === "Cash") cashBalance -= Number(t.amount);
            if (t.method === "Bank") bankBalance -= Number(t.amount);
        }
    });

    // Include today's loan transactions
    loans.forEach(loan => {
        (loan.transactions || []).forEach(t => {
            if (t.date !== today) return;

            if (t.type === "borrow") {
                if (t.method === "cash") cashBalance += Number(t.amount);
                if (t.method === "bank") bankBalance += Number(t.amount);

            } else if (t.type === "repayment") {
                if (t.method === "Cash") cashBalance -= Number(t.amount);
                if (t.method === "Bank") bankBalance -= Number(t.amount);
            }
        });
    });
}

document.getElementById("cashBalance").textContent = money(cashBalance);
document.getElementById("bankBalance").textContent = money(bankBalance);

// Navigation
function openTodayOverall() {
    window.location.href = "today.html";
}

function closeToday() {
    window.location.href = "closing.html";
}