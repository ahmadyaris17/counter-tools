let jsonData = [];

document.getElementById("fileInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    jsonData = JSON.parse(text);
    alert("✅ File berhasil dimuat! Sekarang pilih field dan klik Hitung.");
  } catch (error) {
    alert("❌ Gagal membaca file JSON.");
  }
});

document.getElementById("hitungBtn").addEventListener("click", () => {
  if (!jsonData.length) {
    alert("⚠️ Silakan upload file JSON terlebih dahulu!");
    return;
  }

  const selectedFields = Array.from(document.querySelectorAll(".pilihan input:checked"))
    .map(input => input.value);

  if (selectedFields.length === 0) {
    alert("⚠️ Pilih minimal satu field untuk dihitung!");
    return;
  }

  let hasil = {};
  selectedFields.forEach(field => hasil[field] = 0);

  jsonData.forEach(item => {
    selectedFields.forEach(field => {
      if (field === "qty") {
        // Hitung jumlah total dari detail_barang
        const detail = item.detail_barang || [];
        hasil.qty += detail.reduce((sum, d) => sum + (d.jumlah || 0), 0);
      } else {
        hasil[field] += item[field] || 0;
      }
    });
  });

  const formatRupiah = (num) => "Rp " + num.toLocaleString("id-ID");

  // tampilkan hasil
  const output = Object.entries(hasil)
    .map(([key, value]) => {
      const isRupiah = key.includes("hutang") || key.includes("bayar");
      const formatted = isRupiah ? formatRupiah(value) : value.toFixed(2);
      return `<p>📦 <b>${key}:</b> <span>${formatted}</span></p>`;
    })
    .join("");

  document.getElementById("output").innerHTML = `
    <div class="bg-gray-700 p-5 rounded-xl">
      ${output}
    </div>
  `;
});
