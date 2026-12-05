
import {
  PDFDocument,
  PDFFont,
  PDFPage,
  rgb,
} from "pdf-lib";

import fontkit from "@pdf-lib/fontkit";

// Загружаем исходный PDF-шаблон
export async function loadTemplate() {
  const response = await fetch("/templates/template.pdf");

  if (!response.ok) {
    throw new Error("Не удалось загрузить PDF-шаблон");
  }

  const pdfBytes = await response.arrayBuffer();

  return await PDFDocument.load(pdfBytes);
}

// Загружаем собственные шрифты
async function loadFont(path: string) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Не удалось загрузить шрифт: ${path}`);
  }

  return new Uint8Array(await response.arrayBuffer());
}

// Рассчитываем ширину текста с учётом интервалов
function getTextWidth(
  font: PDFFont,
  text: string,
  size: number,
  spacing: number
) {
  const characters = [...text];

  const textWidth = characters.reduce(
    (width, character) =>
      width + font.widthOfTextAtSize(character, size),
    0
  );

  return textWidth + Math.max(0, characters.length - 1) * spacing;
}

// Рисуем текст с заданным межсимвольным интервалом
function drawSpacedText(
  page: PDFPage,
  text: string,
  font: PDFFont,
  x: number,
  y: number,
  size: number,
  spacing: number
) {
  let currentX = x;

  for (const character of [...text]) {
    page.drawText(character, {
      x: currentX,
      y,
      size,
      font,
      color: rgb(0, 0, 0),
    });

    currentX += font.widthOfTextAtSize(character, size) + spacing;
  }
}

// Генерация PDF
export async function generatePdf(name: string, score: string) {
  const pdfDoc = await loadTemplate();

  pdfDoc.registerFontkit(fontkit);

  const nameFontBytes = await loadFont("/fonts/for_name.ttf");
  const scoreFontBytes = await loadFont("/fonts/for_balov.ttf");

  const nameFont = await pdfDoc.embedFont(nameFontBytes, {
    subset: true,
  });

  const scoreFont = await pdfDoc.embedFont(scoreFontBytes, {
    subset: true,
  });

  const page = pdfDoc.getPages()[0];

  if (!page) {
    throw new Error("В PDF отсутствует страница");
  }

  // Проверяем ФИО
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error("Введите ФИО");
  }

  // Проверяем количество баллов
  if (!/^\d{2}$/.test(score)) {
    throw new Error("Баллы должны состоять ровно из двух цифр");
  }

  // Параметры ФИО
  const nameBox = {
    x: 57,
    y: 318,
    width: 498,
    height: 34,
  };

  const nameSpacing = 0.21 / 1.27;
  let nameSize = 28 / 1.27;

  // Автоматически уменьшаем размер длинного ФИО
  while (
    getTextWidth(nameFont, cleanName, nameSize, nameSpacing) >
      nameBox.width &&
    nameSize > 10
  ) {
    nameSize -= 0.5;
  }

  const nameWidth = getTextWidth(
    nameFont,
    cleanName,
    nameSize,
    nameSpacing
  );

  const nameHeight = nameFont.heightAtSize(nameSize, {
  descender: false,
});

  const nameX = nameBox.x + (nameBox.width - nameWidth) / 2 + 13;
  const nameY = nameBox.y + (nameBox.height - nameHeight) / 2 - 2;

  drawSpacedText(
    page,
    cleanName,
    nameFont,
    nameX,
    nameY,
    nameSize,
    nameSpacing
  );

  // Параметры баллов
  const scoreBox = {
    x: 194,
    y: 225,
    width: 24,
    height: 19,
  };

  const scoreSize = 24 / 1.3;
  const scoreSpacing = 0.48 / 1.3;

  const scoreWidth = getTextWidth(
    scoreFont,
    score,
    scoreSize,
    scoreSpacing
  );

  const scoreHeight = scoreFont.heightAtSize(scoreSize, {
  descender: false,
});

  const scoreX = scoreBox.x + (scoreBox.width - scoreWidth) / 2;
  const scoreY = scoreBox.y + (scoreBox.height - scoreHeight) / 2 - 0.5;

  drawSpacedText(
    page,
    score,
    scoreFont,
    scoreX,
    scoreY,
    scoreSize,
    scoreSpacing
  );

  return await pdfDoc.save();
}
