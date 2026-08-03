const presets = {
  klinik: { workLabel: "Aylık restoratif vaka", work: [20, 500, 10, 120], rpt: 10, cost: [100, 1000, 25, 500] },
  lab: { workLabel: "Aylık üretim adedi", work: [100, 2000, 25, 300], rpt: 8, cost: [50, 600, 25, 200] },
};

const $ = (id) => document.getElementById(id);
const rWork = $("rWork");
const rRpt = $("rRpt");
const rCost = $("rCost");
const fmt = (number) => `$${Math.round(number).toLocaleString("tr-TR")}`;

function paint(range) {
  const progress = ((range.value - range.min) / (range.max - range.min)) * 100;
  range.style.setProperty("--p", `${progress}%`);
}

function calc() {
  const yearly = rWork.value * 12;
  const now = yearly * (rRpt.value / 100) * rCost.value;
  const target = yearly * 0.03 * rCost.value;
  const save = Math.max(0, now - target);

  $("vWork").textContent = Number(rWork.value).toLocaleString("tr-TR");
  $("vRpt").textContent = `%${rRpt.value}`;
  $("vCost").textContent = fmt(rCost.value);
  $("oNow").textContent = `−${fmt(now)}`;
  $("oT").textContent = `−${fmt(Math.min(now, target))}`;
  const savingsOutput = $("oSave");
  const isTargetBand = rRpt.value <= 3;
  savingsOutput.textContent = isTargetBand ? "Zaten hedef banttasınız 👏" : `+${fmt(save)}`;
  savingsOutput.classList.toggle("is-target-band", isTargetBand);

  [rWork, rRpt, rCost].forEach(paint);
}

[rWork, rRpt, rCost].forEach((range) => range.addEventListener("input", calc));

try {
  let value = 0;
  const queryCost = new URLSearchParams(location.search).get("rc");

  if (queryCost && +queryCost > 0) value = +queryCost;
  else {
    const storedCost = +localStorage.getItem("mash_remake_cost");
    if (storedCost > 0) value = storedCost;
  }

  if (value > 0) {
    rCost.step = 1;
    rCost.max = Math.max(Number(rCost.max), value);
    rCost.value = value;
  }
} catch (_) {
  // Storage or query access can be unavailable inside strict iframe environments.
}

document.querySelectorAll("#segMode button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#segMode button").forEach((item) => item.classList.remove("on"));
    button.classList.add("on");

    const preset = presets[button.dataset.mode];
    $("lWork").textContent = preset.workLabel;
    [rWork.min, rWork.max, rWork.step, rWork.value] = preset.work;
    rRpt.value = preset.rpt;
    [rCost.min, rCost.max, rCost.step, rCost.value] = preset.cost;
    calc();
  });
});

calc();
