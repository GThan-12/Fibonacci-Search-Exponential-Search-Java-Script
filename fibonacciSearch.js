// FILE fibonacciSearch.js

const fs = require("fs");
const readline = require("readline");
const { performance } = require("perf_hooks");
const path = require("path");

function fibonacciSearch(arr, x) {
  let iterations = 0;
  let n = arr.length;

  let a = 0;
  let b = 1;
  let c = 1;

  while (c < n) {
    a = b;
    b = c;
    c = a + b;
  }

  let offset = -1;

  while (c > 1) {
    iterations++;

    let i = Math.min(offset + a, n - 1);

    if (arr[i] < x) {
      c = b;
      b = a;
      a = c - b;
      offset = i;
    } else if (arr[i] > x) {
      c = a;
      b = b - a;
      a = c - b;
    } else {
      return { index: i, iterations };
    }
  }

  if (b && arr[offset + 1] == x) {
    return { index: offset + 1, iterations };
  }

  return { index: -1, iterations };
}

function benchmarkFibonacciSearch(dataset, target, repeat = 1000) {
  const singleRun = fibonacciSearch(dataset, target);

  for (let i = 0; i < 100; i++) {
    fibonacciSearch(dataset, target);
  }

  const start = performance.now();
  for (let i = 0; i < repeat; i++) {
    fibonacciSearch(dataset, target);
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
  console.log("        PROGRAM PENCARIAN FIBONACCI SEARCH       ");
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
  console.log("3 nilai teratas :", dataset.slice(0, 3));
  console.log("3 nilai terbawah:", dataset.slice(-3));

  const outputPath = path.join(__dirname, "sorted_index_value_fib.csv");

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
  const result = benchmarkFibonacciSearch(dataset, target, repeat);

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
