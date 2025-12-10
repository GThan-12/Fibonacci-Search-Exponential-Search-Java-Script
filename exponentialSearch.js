// FILE exponentialSearch.js

const fs = require("fs");
const readline = require("readline");
const { performance } = require("perf_hooks");
const path = require("path");

function exponentialSearch(arr, x) {
  let iterations = 0;
  const n = arr.length;

  if (n === 0) return { index: -1, iterations: 0 };

  let i = 1;
  while (i < n && arr[i] < x) {
    iterations++;
    i *= 2;
  }

  let left = Math.floor(i / 2);
  let right = Math.min(i, n - 1);

  while (left <= right) {
    iterations++;
    const mid = Math.floor((left + right) / 2);

    if (arr[mid] == x) return { index: mid, iterations };
    else if (arr[mid] < x) left = mid + 1;
    else right = mid - 1;
  }
  return { index: -1, iterations };
}

function benchmarkExponentialSearch(dataset, target, repeat = 1000) {
  const singleRun = exponentialSearch(dataset, target);

  for (let i = 0; i < 100; i++) {
    exponentialSearch(dataset, target);
  }

  const start = performance.now();
  for (let i = 0; i < repeat; i++) {
    exponentialSearch(dataset, target);
  }
  const end = performance.now();

  const totalTime = end - start;
  const avgTime = totalTime / repeat;

  return {
    index: singleRun.index,
    iterations: singleRun.iterations,
    totalTimeMs: totalTime,
    avgTimeMs: avgTime,
  };
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (query) =>
  new Promise((resolve) => rl.question(query, resolve));

async function main() {
  console.clear();
  console.log("=================================================");
  console.log("       PROGRAM PENCARIAN EXPONENTIAL SEARCH      ");
  console.log("=================================================");

  const filenameInput = await askQuestion("Masukkan nama file CSV: ");
  const filename = path.join(__dirname, filenameInput.trim());

  if (!fs.existsSync(filename)) {
    console.log(`\n[ERROR] File tidak ditemukan di: ${filename}`);
    rl.close();
    return;
  }

  const fileContent = fs.readFileSync(filename, "utf-8");
  const lines = fileContent.trim().split("\n");

  if (lines.length < 2) {
    console.log("[ERROR] CSV kosong atau format salah.");
    rl.close();
    return;
  }

  const headers = lines[0].split(",").map((h) => h.trim());
  console.log("\nKolom tersedia:");
  headers.forEach((h, index) => console.log(`${index + 1}. ${h}`));

  const colIndex = Number(await askQuestion("Pilih nomor kolom (angka): ")) - 1;

  if (isNaN(colIndex) || colIndex < 0 || colIndex >= headers.length) {
    console.log("[ERROR] Pilihan kolom tidak valid.");
    rl.close();
    return;
  }

  console.log(`\nMemproses kolom '${headers[colIndex]}' ...`);

  let rawData = [];
  let isNumeric = true;

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(",");
    const val = row[colIndex]?.trim();

    if (val !== undefined && val !== "") {
      rawData.push(val);
      if (isNaN(val)) isNumeric = false;
    }
  }

  let dataset = isNumeric ? rawData.map(Number) : rawData;
  dataset = isNumeric ? dataset.sort((a, b) => a - b) : dataset.sort();

  console.log(`\nData telah diurutkan. Total: ${dataset.length} baris.`);
  console.log("3 nilai teratas:", dataset.slice(0, 3));
  console.log("3 nilai terbawah:", dataset.slice(-3));

  const outputPath = path.join(__dirname, "sorted_index_value_exp.csv");

  const csvHeader = "IndexTerurut,Nilai\n";
  const csvBody = dataset.map((value, index) => `${index},${value}`).join("\n");

  fs.writeFileSync(outputPath, csvHeader + csvBody, "utf-8");

  console.log(`\nData lengkap kolom telah terurut`);
  console.log(outputPath);
  console.log("[ctrl+click] untuk melihat seluruh data.\n");

  const targetInput = await askQuestion("Masukkan nilai yang dicari: ");
  const target = isNumeric ? Number(targetInput) : targetInput;

  console.log("\n>>> Memulai Pencarian...");

  const repeat = 100000000;
  const result = benchmarkExponentialSearch(dataset, target, repeat);

  console.log("\n================ HASIL ===================");
  console.log(
    `Status          : ${result.index !== -1 ? "DITEMUKAN" : "TIDAK DITEMUKAN"}`
  );

  if (result.index !== -1) {
    console.log(`Index Ditemukan : ${result.index}`);
    console.log(`Nilai           : ${dataset[result.index]}`);
  }

  console.log(`Total Run       : ${repeat} kali`);
  console.log(`Rata-rata       : ${result.avgTimeMs.toFixed(6)} ms`);
  console.log(`Iterasi         : ${result.iterations}`);
  console.log("==========================================");

  rl.close();
}

main();
