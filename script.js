const workoutForm = document.getElementById("workoutForm");
const stepsForm = document.getElementById("stepsForm");

const exerciseInput = document.getElementById("exercise");
const workoutTimeInput = document.getElementById("workoutTime");
const caloriesInput = document.getElementById("burnedCalories");

const stepsDisplay = document.getElementById("steps");
const caloriesDisplay = document.getElementById("calories");
const durationDisplay = document.getElementById("duration");
const workoutList = document.getElementById("workoutList");
const weeklyChart = document.getElementById("weeklyChart");

let workouts = JSON.parse(localStorage.getItem("workouts")) || [];

let dailySteps = Number(localStorage.getItem("dailySteps")) || 0;

function displayWorkouts() {
    workoutList.innerHTML = "";

    let totalCalories = 0;
    let totalDuration = 0;

    if (workouts.length === 0) {
        workoutList.textContent = "No workouts added yet.";
    }

    workouts.forEach(function(workout) {
        totalCalories += Number(workout.calories);
        totalDuration += Number(workout.duration);

        const item = document.createElement("div");
        item.style.padding = "12px";
        item.style.marginBottom = "10px";
        item.style.background = "#f0f4f8";
        item.style.borderRadius = "8px";

        const name = document.createElement("strong");
        name.textContent = workout.exercise;

        const details = document.createElement("p");
        details.textContent =
            "Duration: " + workout.duration +
            " minutes | Calories: " + workout.calories + " kcal";

        item.appendChild(name);
        item.appendChild(details);
        workoutList.appendChild(item);
    });

    caloriesDisplay.textContent = totalCalories;
    durationDisplay.textContent = totalDuration;
    stepsDisplay.textContent = dailySteps.toLocaleString();
}

stepsForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const input = document.getElementById("stepCount");
    const value = Number(input.value);

    if (!Number.isSafeInteger(value) || value < 0) {
        alert("Please enter a valid step count.");
        return;
    }

    dailySteps = value;

    localStorage.setItem("dailySteps", dailySteps);

    displayWorkouts();

    stepsForm.reset();

    alert("Daily steps saved successfully!");
});

workoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const exercise = exerciseInput.value.trim();
    const duration = Number(workoutTimeInput.value);
    const calories = Number(caloriesInput.value);

    if (
        !exercise ||
        !Number.isFinite(duration) ||
        !Number.isFinite(calories) ||
        duration <= 0 ||
        calories < 0
    ) {
        alert("Please enter valid workout details.");
        return;
    }

    const newWorkout = {
        exercise: exercise,
        duration: duration,
        calories: calories,
        date: new Date().toLocaleDateString("en-CA")
    };

    workouts.push(newWorkout);

    localStorage.setItem("workouts", JSON.stringify(workouts));

    displayWorkouts();
    displayWeeklyChart();

    workoutForm.reset();

    alert("Workout added successfully!");
});

function displayWeeklyChart() {
    weeklyChart.innerHTML = "";

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const dateKey = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");

        const total = workouts
            .filter(w => w.date === dateKey)
            .reduce((sum, w) => sum + Number(w.duration), 0);

        const day = document.createElement("div");
        day.className = "chart-day";

        const label = document.createElement("span");
        label.textContent = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const barContainer = document.createElement("div");
        barContainer.className = "bar-container";

        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = Math.max(
            total > 0 ? 12 : 3,
            Math.min(total, 60) / 60 * 100
        ) + "px";
        bar.title = total + " workout minutes";

        const value = document.createElement("small");
        value.textContent = total + " min";

        barContainer.appendChild(bar);
        day.appendChild(label);
        day.appendChild(barContainer);
        day.appendChild(value);

        weeklyChart.appendChild(day);
    }
}

displayWorkouts();
displayWeeklyChart();