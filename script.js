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
    
    // Hitung total data
    const totalData = countTotalData(jsonData);
    const dataCountEl = document.getElementById("dataCount");
    dataCountEl.textContent = `📊 Total data: ${totalData} baris`;
    dataCountEl.classList.remove("hidden");
    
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

function countTotalData(jsonData) {
  let total = 0;
  for (const [table, rows] of Object.entries(jsonData)) {
    if (Array.isArray(rows)) {
      total += rows.length;
    }
  }
  return total;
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
    
    const legendContainer = document.createElement("div");
    legendContainer.classList.add("legend-container");
    
    const legend = document.createElement("legend");
    legend.classList.add("legend-title");
    // Sembunyikan nama "default", tampilkan 📂 untuk table lainnya
    legend.textContent = table === "default" ? "📊 Field numerik" : `📂 ${table}`;
    
    const checkAllBtn = document.createElement("button");
    checkAllBtn.classList.add("check-all-btn");
    checkAllBtn.innerHTML = "✓ Cek";
    checkAllBtn.title = "Check semua";
    checkAllBtn.onclick = (e) => {
      e.preventDefault();
      const checkboxes = fieldset.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => cb.checked = true);
    };
    
    const resetCheckBtn = document.createElement("button");
    resetCheckBtn.classList.add("reset-check-btn");
    resetCheckBtn.innerHTML = "✕ Uncheck";
    resetCheckBtn.title = "Uncheck semua";
    resetCheckBtn.onclick = (e) => {
      e.preventDefault();
      const checkboxes = fieldset.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => cb.checked = false);
    };
    
    const legendActions = document.createElement("div");
    legendActions.classList.add("legend-actions");
    legendActions.appendChild(checkAllBtn);
    legendActions.appendChild(resetCheckBtn);

    legendContainer.appendChild(legend);
    legendContainer.appendChild(legendActions);
    fieldset.appendChild(legendContainer);

    const div = document.createElement("div");
    div.classList.add("checkbox-group");

    fields.forEach((f) => {
      const label = document.createElement("label");
      // default tidak dicentang
      label.innerHTML = `<input type="checkbox" value="${f}" data-table="${table}"> ${f}`;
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
    const table = cb.getAttribute("data-table");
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
  
  // Auto scroll ke hasil
  setTimeout(() => {
    document.getElementById("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
});

document.getElementById("resetBtn").addEventListener("click", () => {
  // Reset semua data
  jsonData = {};
  numericFieldsByTable = {};
  
  // Reset file input
  document.getElementById("fileInput").value = "";
  document.getElementById("fileName").textContent = "Belum ada file dipilih";
  document.getElementById("dataCount").classList.add("hidden");
  
  // Sembunyikan section
  document.getElementById("structureContainer").classList.add("hidden");
  document.getElementById("result").classList.add("hidden");
  
  // Kosongkan konten
  document.getElementById("fieldSelection").innerHTML = "";
  document.getElementById("totals").textContent = "";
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
