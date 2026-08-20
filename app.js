const CONFIG = {
  forecasters: [
    { id: "metoffice", name: "Met Office", enabled: true },
    { id: "bbc", name: "BBC", enabled: true },
    { id: "meteo", name: "Meteoblue", enabled: true },
    { id: "yr", name: "YR", enabled: true }
  ],
  conditions: {
    rain: { name: "Rain", unit: "mm" },
    cloud: { name: "Cloud", unit: "%" },
    wind: { name: "Wind", unit: "mph" },
    temperature: { name: "Temperature", unit: "°C" },
    sunshine: { name: "Sunshine", unit: "hrs" },
    uv: { name: "UV", unit: "index" }
  }
};

const state = {
  condition: "rain",
  rollback: 0,
  postcode: "TA6",
  selected: new Set(CONFIG.forecasters.map(f => f.id))
};

const postcode = document.getElementById("postcode");
const condition = document.getElementById("condition");
const rollback = document.getElementById("rollback");
const rollbackLabel = document.getElementById("rollbackLabel");
const forecasters = document.getElementById("forecasters");
const table = document.getElementById("forecastTable");
const conditionTitle = document.getElementById("conditionTitle");
const locationLabel = document.getElementById("locationLabel");

function renderForecasters() {
  forecasters.innerHTML = "";

  CONFIG.forecasters.forEach(source => {
    const label = document.createElement("label");
    label.className = "check";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = state.selected.has(source.id);

    input.addEventListener("change", () => {
      if (input.checked) {
        state.selected.add(source.id);
      } else {
        state.selected.delete(source.id);
      }
      renderTable();
    });

    const text = document.createElement("span");
    text.textContent = source.name;

    label.append(input, text);
    forecasters.appendChild(label);
  });
}

function demoValue(day, sourceId, conditionName) {
  const offsets = {
    metoffice: 0,
    bbc: 0.6,
    meteo: -0.5,
    yr: 0.9
  };

  const sourceOffset = offsets[sourceId] ?? 0;
  const trend = state.rollback * 0.35;

  let value;

  switch (conditionName) {
    case "rain":
      value = Math.max(0, 1.5 + day * 0.7 + sourceOffset + trend);
      break;
    case "cloud":
      value = Math.min(100, Math.max(0, 48 + day * 4 + sourceOffset * 5 + trend * 3));
      break;
    case "wind":
      value = Math.max(0, 7 + day * 0.9 + sourceOffset + trend);
      break;
    case "temperature":
      value = 17.5 - day * 0.35 + sourceOffset * 0.4 - trend * 0.2;
      break;
    case "sunshine":
      value = Math.max(0, 5.2 - day * 0.35 - sourceOffset * 0.2 - trend * 0.1);
      break;
    case "uv":
      value = Math.max(0, 4.0 - day * 0.2 + sourceOffset * 0.15 - trend * 0.1);
      break;
    default:
      value = 0;
  }

  return value;
}

function formatValue(value, conditionName) {
  if (conditionName === "cloud") {
    return Math.round(value).toString();
  }

  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1);
}

function renderTable() {
  const selectedSources = CONFIG.forecasters.filter(
    source => state.selected.has(source.id)
  );

  const conditionData = CONFIG.conditions[state.condition];

  conditionTitle.textContent = conditionData.name;
  locationLabel.textContent = state.postcode || "Location";

  table.innerHTML = "";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");

  const dayHead = document.createElement("th");
  dayHead.textContent = "Day";
  headRow.appendChild(dayHead);

  selectedSources.forEach(source => {
    const th = document.createElement("th");

    const name = document.createElement("span");
    name.textContent = source.name;

    const unit = document.createElement("small");
    unit.textContent = conditionData.unit;

    th.append(name, unit);
    headRow.appendChild(th);
  });

  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  [7, 6, 5, 4, 3, 2, 1].forEach(day => {
    const row = document.createElement("tr");

    const dayCell = document.createElement("td");
    dayCell.className = "day";
    dayCell.textContent = day;
    row.appendChild(dayCell);

    selectedSources.forEach(source => {
      const cell = document.createElement("td");
      cell.textContent = formatValue(
        demoValue(day, source.id, state.condition),
        state.condition
      );
      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
}

function updateRollbackLabel() {
  rollbackLabel.textContent =
    state.rollback === 0
      ? "Latest forecast"
      : `${state.rollback} day${state.rollback === 1 ? "" : "s"} back`;
}

condition.addEventListener("change", () => {
  state.condition = condition.value;
  renderTable();
});

rollback.addEventListener("input", () => {
  state.rollback = Number(rollback.value);
  updateRollbackLabel();
  renderTable();
});

document.getElementById("updateLocation").addEventListener("click", () => {
  state.postcode = postcode.value.trim().toUpperCase();
  postcode.value = state.postcode;
  renderTable();
});

renderForecasters();
updateRollbackLabel();
renderTable();
