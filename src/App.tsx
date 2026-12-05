
import { useState, useEffect } from "react";
import { generatePdf } from "./services/pdfService";
import PdfPreview from "./components/PdfPreview";
import "./App.css";

function App() {
  const [name, setName] = useState("");
  const [score, setScore] = useState("");
  const [pdfUrl, setPdfUrl] = useState("/templates/template.pdf");

  // Освобождаем старые временные ссылки
  useEffect(() => {
    return () => {
      if (pdfUrl.startsWith("blob:")) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  async function handleGenerate() {
    if (!name.trim() || !score.trim()) {
      alert("Заполните все поля!");
      return;
    }

    try {
      const pdfBytes = await generatePdf(name, score);

      const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
      new Uint8Array(pdfBuffer).set(pdfBytes);

      const blob = new Blob([pdfBuffer], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);

      setPdfUrl(url);

      const link = document.createElement("a");
      link.href = url;
      link.download = "document.pdf";
      link.click();

    } catch (error) {
      console.error(error);
      alert("Ошибка при создании PDF");
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Генератор документов</h1>
        <p>
          Создание и предварительный просмотр демонстрационных документов
        </p>
      </header>

      <main className="workspace">
        <section className="panel">
          <h2>Данные документа</h2>

          <div className="field">
            <label>ФИО</label>
            <input
              type="text"
              placeholder="Введите ФИО"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="field">
            <label>Количество баллов</label>
            <input
              type="number"
              placeholder="Введите баллы"
              value={score}
              onChange={(event) => setScore(event.target.value)}
            />
          </div>

          <button
            className="generate-button"
            onClick={handleGenerate}
          >
            Создать образец
          </button>
        </section>

        <section className="panel preview">
          <div className="preview-content">
            <h2>Предпросмотр</h2>
            <p>Демонстрационный документ</p>

            <PdfPreview fileUrl={pdfUrl} />
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
