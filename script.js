const presets = {
  clinic: {
    workLabel: "Aylık restoratif vaka",
    work: [20, 500, 10, 120],
    repeat: 10,
    cost: [100, 1500, 25, 500],
  },
  lab: {
    workLabel: "Aylık üretim adedi",
    work: [100, 2000, 25, 300],
    repeat: 8,
    cost: [50, 600, 25, 200],
  },
};

const workRange = document.getElementById("workRange");
const repeatRange = document.getElementById("repeatRange");
const costRange = document.getElementById("costRange");
const modeButtons = [...document.querySelectorAll("#modeSwitch button")];

const formatNumber = (number) => Math.round(number).toLocaleString("tr-TR");
const formatCurrency = (number) => `$${formatNumber(number)}`;

function paintRange(range) {
  const progress = ((range.value - range.min) / (range.max - range.min)) * 100;
  range.style.setProperty("--progress", `${progress}%`);
}

function calculate() {
  const yearlyWork = Number(workRange.value) * 12;
  const currentLoss = yearlyWork * (Number(repeatRange.value) / 100) * Number(costRange.value);
  const targetLoss = yearlyWork * 0.03 * Number(costRange.value);
  const savings = Math.max(0, currentLoss - targetLoss);

  document.getElementById("workValue").textContent = formatNumber(workRange.value);
  document.getElementById("repeatValue").textContent = `%${repeatRange.value}`;
  document.getElementById("costValue").textContent = formatCurrency(costRange.value);
  document.getElementById("currentLoss").textContent = `−${formatCurrency(currentLoss)}`;
  document.getElementById("targetLoss").textContent = `−${formatCurrency(Math.min(currentLoss, targetLoss))}`;
  document.getElementById("savingsValue").textContent =
    Number(repeatRange.value) <= 3 ? "Zaten hedef banttasınız" : `+${formatCurrency(savings)}`;

  [workRange, repeatRange, costRange].forEach(paintRange);
}

function applyPreset(mode) {
  const preset = presets[mode];

  document.getElementById("workLabel").textContent = preset.workLabel;
  [workRange.min, workRange.max, workRange.step, workRange.value] = preset.work;
  repeatRange.value = preset.repeat;
  [costRange.min, costRange.max, costRange.step, costRange.value] = preset.cost;

  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  calculate();
}

[workRange, repeatRange, costRange].forEach((range) => {
  range.addEventListener("input", calculate);
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => applyPreset(button.dataset.mode));
});

try {
  const queryCost = Number(new URLSearchParams(window.location.search).get("rc"));
  const storedCost = Number(window.localStorage.getItem("mash_remake_cost"));
  const customCost = queryCost > 0 ? queryCost : storedCost > 0 ? storedCost : 0;

  if (customCost > 0) {
    costRange.step = "1";
    costRange.max = String(Math.max(Number(costRange.max), customCost));
    costRange.value = String(customCost);
  }
} catch (_) {
  // Storage or query access can be unavailable inside strict iframe environments.
}

calculate();
