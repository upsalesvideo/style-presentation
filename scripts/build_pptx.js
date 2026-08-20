// build_pptx.js — собирает единый PPTX из готовых картинок слайдов.
// Каждая картинка вставляется на всю площадь слайда (формат берётся из project.json).
// Запуск:  node build_pptx.js path/to/project.json [--jpg]
//   --jpg : использовать сжатые slide_NN.jpg (лёгкий PPTX для загрузки в Google Slides);
//           перед этим выполни:  python compress_slides.py project.json
// Требует: npm install pptxgenjs  (в папке скилла уже установлено)

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");

const cfgPath = process.argv[2];
if (!cfgPath) {
  console.error("Использование: node build_pptx.js project.json [--jpg]");
  process.exit(1);
}
const useJpg = process.argv.includes("--jpg");
const ext = useJpg ? "jpg" : "png";
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const outDir = cfg.out_dir;

// размеры слайда из aspect_ratio (по умолчанию 16:9)
const ar = cfg.aspect_ratio || "16:9";
let W = 13.333, H = 7.5; // 16:9
if (ar === "9:16") { W = 7.5; H = 13.333; }
else if (ar === "4:3") { W = 10; H = 7.5; }
else if (ar === "3:4") { W = 7.5; H = 10; }
else if (ar === "4:5") { W = 8; H = 10; }
else if (ar === "1:1") { W = 9; H = 9; }

const pptx = new pptxgen();
pptx.defineLayout({ name: "CUSTOM", width: W, height: H });
pptx.layout = "CUSTOM";
pptx.title = cfg.project_name || "Presentation";

let added = 0;
const slides = (cfg.slides || []).slice().sort((a, b) => a.num - b.num);
for (const s of slides) {
  const file = path.join(outDir, "slide_" + String(s.num).padStart(2, "0") + "." + ext);
  if (!fs.existsSync(file)) {
    console.log("ПРОПУСК (нет файла): " + file);
    continue;
  }
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };
  slide.addImage({ path: file, x: 0, y: 0, w: W, h: H });
  added++;
}

const safeName = (cfg.project_name || "presentation").replace(/[\\/:*?"<>|]/g, "_");
const out = path.join(outDir, safeName + (useJpg ? "_google" : "") + ".pptx");
pptx.writeFile({ fileName: out }).then(() => {
  console.log("OK: " + out + " (слайдов: " + added + ")");
});
