import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const bookDir = path.join(root, "assets", "books", "farsi", "books", "sozler");
const photoDir = path.join(root, "assets", "books", "farsi", "bookPhotos");
const coverPath = path.join(photoDir, "frs_sozler.svg");
const fihristPath = path.join(bookDir, "fihrist.txt");
const api = "https://risale.site/api.php";

const chapters = [
  ["Birinci Söz/fa", "گفتار نخست"],
  ["İkinci Söz/fa", "گفتار دوم"],
  ["Üçüncü Söz/fa", "گفتار سوم"],
  ["Dördüncü Söz/fa", "گفتار چهارم"],
  ["Beşinci Söz/fa", "گفتار پنجم"],
  ["Altıncı Söz/fa", "گفتار ششم"],
  ["Yedinci Söz/fa", "گفتار هفتم"],
  ["Sekizinci Söz/fa", "گفتار هشتم"],
  ["Dokuzuncu Söz/fa", "گفتار نهم"],
  ["Onuncu Söz/fa", "گفتار دهم"],
  ["On Birinci Söz/fa", "گفتار یازدهم"],
  ["On İkinci Söz/fa", "گفتار دوازدهم"],
  ["On Üçüncü Söz/fa", "گفتار سیزدهم"],
  ["On Dördüncü Söz/fa", "گفتار چهاردهم"],
  ["On Beşinci Söz/fa", "گفتار پانزدهم"],
  ["On Altıncı Söz/fa", "گفتار شانزدهم"],
  ["On Yedinci Söz/fa", "گفتار هفدهم"],
  ["On Sekizinci Söz/fa", "گفتار هجدهم"],
  ["On Dokuzuncu Söz/fa", "گفتار نوزدهم"],
  ["Yirminci Söz/fa", "گفتار بیستم"],
  ["Yirmi Birinci Söz/fa", "گفتار بیست و یکم"],
  ["Yirmi İkinci Söz/fa", "گفتار بیست و دوم"],
  ["Yirmi Üçüncü Söz/fa", "گفتار بیست و سوم"],
  ["Yirmi Dördüncü Söz/fa", "گفتار بیست و چهارم"],
  ["Yirmi Beşinci Söz/fa", "گفتار بیست و پنجم"],
  ["Yirmi Altıncı Söz/fa", "گفتار بیست و ششم"],
  ["Yirmi Yedinci Söz/fa", "گفتار بیست و هفتم"],
  ["Yirmi Sekizinci Söz/fa", "گفتار بیست و هشتم"],
  ["Yirmi Dokuzuncu Söz/fa", "گفتار بیست و نهم"],
  ["Otuzuncu Söz/fa", "گفتار سی ام"],
  ["Otuz Birinci Söz/fa", "گفتار سی و یکم"],
  ["Otuz İkinci Söz/fa", "گفتار سی و دوم"],
  ["Otuz Üçüncü Söz/fa", "گفتار سی و سوم"]
];

await mkdir(bookDir, { recursive: true });
await mkdir(photoDir, { recursive: true });

await writeFile(coverPath, `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="330" viewBox="0 0 220 330">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#8a1026"/>
      <stop offset="0.58" stop-color="#d71942"/>
      <stop offset="1" stop-color="#7b0d22"/>
    </linearGradient>
  </defs>
  <rect width="220" height="330" rx="4" fill="url(#g)"/>
  <rect x="20" y="24" width="180" height="282" fill="none" stroke="#d6a84f" stroke-width="4"/>
  <rect x="34" y="39" width="152" height="252" fill="none" stroke="#f1c96a" stroke-width="1.5"/>
  <text x="110" y="134" fill="#ffd768" font-size="30" font-family="Tahoma, Arial" text-anchor="middle" direction="rtl">گفتارها</text>
  <text x="110" y="188" fill="#ffd768" font-size="17" font-family="Tahoma, Arial" text-anchor="middle" direction="rtl">رساله نور</text>
  <text x="110" y="242" fill="#ffd768" font-size="13" font-family="Tahoma, Arial" text-anchor="middle" direction="rtl">بدیع‌الزمان سعید نورسی</text>
</svg>
`, "utf8");

const fihrist = [];

for (const [index, [page, faTitle]] of chapters.entries()) {
  console.log(`Downloading ${faTitle}...`);
  const params = new URLSearchParams({
    action: "parse",
    page,
    prop: "text",
    format: "json",
    disableeditsection: "1"
  });
  const response = await fetch(`${api}?${params}`);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${page}`);
  const json = await response.json();
  const content = json.parse?.text?.["*"] ?? "";

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="utf-8">
    <title>${faTitle}</title>
    <style>
      body {
        margin: 0;
        padding: 24px 32px 70px;
        background: #fff;
        color: #222;
        direction: rtl;
        font-family: Tahoma, Arial, sans-serif;
        font-size: 130%;
        line-height: 2.15;
      }
      .mw-parser-output {
        max-width: 920px;
        margin: 0 auto;
      }
      h1, h2, h3 {
        line-height: 1.6;
        color: #333;
      }
      a {
        color: #147c89;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      img {
        max-width: 100%;
        height: auto;
      }
      .reference,
      .mw-editsection,
      .metadata,
      .noprint {
        display: none !important;
      }
    </style>
  </head>
  <body>
    <main class="mw-parser-output">
      <h1>${faTitle}</h1>
      ${content}
    </main>
  </body>
</html>
`;

  await writeFile(path.join(bookDir, `sozler-section-${index}.html`), html, "utf8");
  fihrist.push(`#${index + 1}::fihrist-${index}::${faTitle}`);
}

await writeFile(fihristPath, `${fihrist.join("\n")}\n`, "utf8");
console.log(`Done. Downloaded ${chapters.length} chapters into ${bookDir}`);
