let jsonData = {};
let numericFieldsByTable = {};

document.getElementById("fileInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  document.getElementById("fileName").textContent = `📄 ${file.name}`;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    jsonData = normalizeData(parsed);
    numericFieldsByTable = detectNumericFields(jsonData);
    renderFieldSelection(numericFieldsByTable);
  } catch (err) {
    console.error(err);
    alert("❌ File JSON tidak valid.");
  }
});

function normalizeData(data) {
  if (Array.isArray(data)) {
    const grouped = {};
    data.forEach((row) => {
      const t = row.tabel || "default";
      grouped[t] ??= [];
      grouped[t].push(row);
    });
    return grouped;
  }
  return data;
}

function detectNumericFields(jsonData) {
  const result = {};
  for (const [table, rows] of Object.entries(jsonData)) {
    if (!Array.isArray(rows)) continue;
    const fields = {};
    rows.forEach((row) => {
      for (const [key, val] of Object.entries(row)) {
        if (typeof val === "number") fields[key] = true;
      }
    });
    result[table] = Object.keys(fields);
  }
  return result;
}

function renderFieldSelection(structure) {
  const container = document.getElementById("fieldSelection");
  container.innerHTML = "";

  for (const [table, fields] of Object.entries(structure)) {
    const fieldset = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = `📂 ${table}`;
    fieldset.appendChild(legend);

    const div = document.createElement("div");
    div.classList.add("checkbox-group");

    fields.forEach((f) => {
      const label = document.createElement("label");
      // default tidak dicentang
      label.innerHTML = `<input type="checkbox" value="${f}"> ${f}`;
      div.appendChild(label);
    });

    fieldset.appendChild(div);
    container.appendChild(fieldset);
  }

  document.getElementById("structureContainer").classList.remove("hidden");
  document.getElementById("result").classList.add("hidden");
}

document.getElementById("calculateBtn").addEventListener("click", () => {
  const selected = {};
  const checkboxes = document.querySelectorAll("#fieldSelection input:checked");
  checkboxes.forEach((cb) => {
    const table = cb.closest("fieldset").querySelector("legend").textContent.replace("📂 ", "");
    selected[table] ??= [];
    selected[table].push(cb.value);
  });

  if (Object.keys(selected).length === 0) {
    alert("⚠️ Pilih minimal satu field terlebih dahulu.");
    return;
  }

  const totals = calculateTotals(jsonData, selected);
  document.getElementById("totals").textContent = JSON.stringify(totals, null, 2);
  document.getElementById("result").classList.remove("hidden");
});

function calculateTotals(jsonData, selectedFields) {
  const result = {};
  for (const [table, fields] of Object.entries(selectedFields)) {
    const rows = jsonData[table] || [];
    const sum = {};
    rows.forEach((row) => {
      fields.forEach((field) => {
        if (typeof row[field] === "number") {
          sum[field] = (sum[field] || 0) + row[field];
        }
      });
    });
    result[table] = formatTotals(sum);
  }
  return result;
}

function formatTotals(obj) {
  const formatRupiah = (num) => "Rp " + num.toLocaleString("id-ID");
  const formatted = {};
  for (const [key, val] of Object.entries(obj)) {
    if (["hutang", "bayar", "jumlah", "harga"].some(k => key.toLowerCase().includes(k))) {
      formatted[key] = formatRupiah(val);
    } else {
      formatted[key] = Number.isInteger(val) ? val : val.toFixed(2);
    }
  }
  return formatted;
}
