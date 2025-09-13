let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let goals = JSON.parse(localStorage.getItem('goals')) || [];
let budget = parseFloat(localStorage.getItem('budget')) || 0;
let alerts = [];

function showSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    updateDashboard();
    updateAnalytics();
    updateAlerts();
}

function categorizeExpense(description) {
    const lowerDesc = description.toLowerCase();
    if (lowerDesc.includes('food') || lowerDesc.includes('restaurant') || lowerDesc.includes('grocery')) return 'Food';
    if (lowerDesc.includes('transport') || lowerDesc.includes('bus') || lowerDesc.includes('taxi')) return 'Transportation';
    if (lowerDesc.includes('book') || lowerDesc.includes('course') || lowerDesc.includes('education')) return 'Education';
    if (lowerDesc.includes('entertainment') || lowerDesc.includes('movie') || lowerDesc.includes('game')) return 'Entertainment';
    if (lowerDesc.includes('rent') || lowerDesc.includes('utility') || lowerDesc.includes('bill')) return 'Housing/Utilities';
    return 'Other';
}

document.getElementById('expense-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = categorizeExpense(description);
    const expense = { description, amount, category, date: new Date().toISOString() };
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    document.getElementById('description').value = '';
    document.getElementById('amount').value = '';
    updateDashboard();
    updateAnalytics();
    checkAlerts();
    showSection('dashboard');
});

document.getElementById('goal-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('goal-name').value;
    const amount = parseFloat(document.getElementById('goal-amount').value);
    const deadline = document.getElementById('goal-deadline').value;
    const goal = { name, amount, deadline, progress: 0 };
    goals.push(goal);
    localStorage.setItem('goals', JSON.stringify(goals));
    document.getElementById('goal-name').value = '';
    document.getElementById('goal-amount').value = '';
    document.getElementById('goal-deadline').value = '';
    updateGoals();
    showSection('goals');
});

function updateDashboard() {
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    document.getElementById('total-budget').textContent = budget.toFixed(2);
    document.getElementById('total-spent').textContent = totalSpent.toFixed(2);
    document.getElementById('remaining').textContent = (budget - totalSpent).toFixed(2);

    const expenseList = document.getElementById('expense-list');
    expenseList.innerHTML = '';
    expenses.slice(-5).forEach(exp => {
        const li = document.createElement('li');
        li.textContent = `${exp.description} - $${exp.amount.toFixed(2)} (${exp.category})`;
        expenseList.appendChild(li);
    });
}

function updateGoals() {
    const goalsList = document.getElementById('goals-list');
    goalsList.innerHTML = '';
    goals.forEach((goal, index) => {
        const li = document.createElement('li');
        const progress = calculateProgress(goal);
        li.innerHTML = `
            <strong>${goal.name}</strong><br>
            Target: $${goal.amount.toFixed(2)} by ${goal.deadline}<br>
            Progress: $${progress.toFixed(2)} (${((progress / goal.amount) * 100).toFixed(2)}%)
            <progress value="${progress}" max="${goal.amount}"></progress>
        `;
        goalsList.appendChild(li);
    });
}

function calculateProgress(goal) {
    // Simple: assume savings from non-essential expenses
    const savings = expenses.filter(exp => exp.category !== 'Housing/Utilities' && exp.category !== 'Education').reduce((sum, exp) => sum + exp.amount, 0);
    return Math.min(savings, goal.amount);
}

function updateAnalytics() {
    const categories = {};
    expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    const trendsDiv = document.getElementById('spending-trends');
    trendsDiv.innerHTML = '<h3>Spending Trends</h3>';
    for (const [cat, amt] of Object.entries(categories)) {
        trendsDiv.innerHTML += `<p>${cat}: $${amt.toFixed(2)}</p>`;
    }

    const optimizationDiv = document.getElementById('budget-optimization');
    optimizationDiv.innerHTML = '<h3>Budget Optimization Suggestions</h3>';
    const avgSpending = Object.values(categories).reduce((a, b) => a + b, 0) / Object.keys(categories).length || 0;
    optimizationDiv.innerHTML += `<p>Average spending per category: $${avgSpending.toFixed(2)}. Consider allocating budget accordingly.</p>`;

    // Simple chart
    const canvas = document.getElementById('analytics-chart');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cats = Object.keys(categories);
    const amts = Object.values(categories);
    const barWidth = canvas.width / cats.length;
    amts.forEach((amt, i) => {
        const height = (amt / Math.max(...amts)) * canvas.height;
        ctx.fillStyle = 'green';
        ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 5, height);
        ctx.fillText(cats[i], i * barWidth, canvas.height - 10);
    });
}

function checkAlerts() {
    alerts = [];
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    if (totalSpent > budget * 0.8) {
        alerts.push('Warning: You have spent over 80% of your budget.');
    }
    const recentExpenses = expenses.slice(-3);
    const highSpending = recentExpenses.filter(exp => exp.amount > 50);
    if (highSpending.length > 0) {
        alerts.push('Alert: High spending detected in recent transactions.');
    }
    updateAlerts();
}

function updateAlerts() {
    const alertList = document.getElementById('alert-list');
    alertList.innerHTML = '';
    alerts.forEach(alert => {
        const li = document.createElement('li');
        li.textContent = alert;
        li.style.color = 'red';
        alertList.appendChild(li);
    });
}

// Set budget (simple, can be expanded)
budget = 1000; // Default, or prompt user
localStorage.setItem('budget', budget);

// Initial load
updateDashboard();
updateGoals();
updateAnalytics();
checkAlerts();
showSection('dashboard');
