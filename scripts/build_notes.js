// build_notes.js — собирает Word-документ с текстовыми подсказками докладчику.
// Берёт из project.json: project_name, accent_color, slides[{num,title,on_slide,narration,example[]}].
// Запуск:  node build_notes.js path/to/project.json
// Требует: npm install docx  (в папке запуска или глобально)

const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel,
  BorderStyle, PageNumber, Footer,
} = require("docx");

const cfgPath = process.argv[2];
if (!cfgPath) {
  console.error("Использование: node build_notes.js project.json");
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const ACCENT = (cfg.accent_color || "1F4A3D").replace("#", "");
const slides = (cfg.slides || []).slice().sort((a, b) => a.num - b.num);

function h2(num, title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT, space: 4 } },
    children: [
      new TextRun({ text: `Слайд ${num}. `, bold: true, color: ACCENT }),
      new TextRun({ text: title || "", bold: true }),
    ],
  });
}
function label(text) {
  return new Paragraph({
    spacing: { before: 120, after: 40 },
    children: [new TextRun({ text, bold: true, color: ACCENT, size: 22 })],
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 80 },
    indent: opts.quote ? { left: 360 } : undefined,
    border: opts.quote ? { left: { style: BorderStyle.SINGLE, size: 18, color: ACCENT, space: 12 } } : undefined,
    children: [new TextRun({ text, italics: !!opts.italic })],
  });
}

const children = [];
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 1000, after: 80 },
  children: [new TextRun({ text: (cfg.subtitle || "ПОДСКАЗКИ ДОКЛАДЧИКУ").toUpperCase(), bold: true, color: ACCENT, size: 28 })],
}));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 80 },
  children: [new TextRun({ text: cfg.project_name || "Презентация", bold: true, size: 44 })],
}));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 800 },
  children: [new TextRun({ text: "Текстовые подсказки к каждому слайду", italics: true, size: 26 })],
}));

for (const s of slides) {
  children.push(h2(s.num, s.title));
  if (s.on_slide) { children.push(label("На слайде:")); children.push(body(s.on_slide)); }
  if (s.narration) { children.push(label("Что говорить:")); children.push(body(s.narration)); }
  if (Array.isArray(s.example) && s.example.length) {
    children.push(label(s.example_label || "Текст для зачитывания:"));
    for (const line of s.example) children.push(body(line, { quote: true, italic: true }));
  }
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: {
      default: new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: (cfg.project_name || "") + "   |   стр. ", size: 18, color: "888888" }),
                   new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" })],
      })] }),
    },
    children,
  }],
});

const safeName = (cfg.project_name || "presentation").replace(/[\\/:*?"<>|]/g, "_");
const out = path.join(cfg.out_dir, "Подсказки_" + safeName + ".docx");
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(out, buf); console.log("OK: " + out); });
