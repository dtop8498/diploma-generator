
import { useState, useEffect } from "react";
import { generatePdf } from "./services/pdfService";
import PdfPreview from "./components/PdfPreview";
import "./App.css";



let lastSoundTime = 0;

function playSuccessChime() {
  const now = Date.now();

  // Не чаще одного звука в 10 секунд
  if (now - lastSoundTime < 10000) return;

  lastSoundTime = now;

  const sounds = [
    "/hallelujah.mp3",
    "/victory.mp3",
  ];

  const randomSound =
    sounds[Math.floor(Math.random() * sounds.length)];

  const audio = new Audio(randomSound);
  audio.volume = 0.7;

  audio.play().catch((error) => {
    console.error("Не удалось воспроизвести звук:", error);
  });
}



function App() {
  const [name, setName] = useState("");
  const [score, setScore] = useState("");
  const [pdfUrl, setPdfUrl] = useState("/templates/template.pdf");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Автоматическая генерация PDF
  useEffect(() => {
    if (!name.trim() || !score.trim()) {
      setPdfUrl("/templates/template.pdf");
      setIsReady(false);
      setIsGenerating(false);
      setError("");
      return;
    }

    let active = true;
    setIsGenerating(true);
    setError("");

    const timeout = window.setTimeout(async () => {
      try {
        const pdfBytes = await generatePdf(name.trim(), score.trim());

        const buffer = new ArrayBuffer(pdfBytes.byteLength);
        new Uint8Array(buffer).set(pdfBytes);

        const blob = new Blob([buffer], {
          type: "application/pdf",
        });

        const url = URL.createObjectURL(blob);

        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }

        setPdfUrl(url);
        setIsReady(true);
      } catch (err) {
        console.error(err);

        if (active) {
          setError("Не удалось создать документ. Проверьте введённые данные.");
          setIsReady(false);
        }
      } finally {
        if (active) {
          setIsGenerating(false);
        }
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [name, score]);

  // Освобождение временных PDF-ссылок
  useEffect(() => {
    return () => {
      if (pdfUrl.startsWith("blob:")) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  function handleDownload() {
    if (!isReady || !pdfUrl.startsWith("blob:")) return;

    playSuccessChime();

    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = "document.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText("+79101615996");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Не удалось скопировать номер. Скопируйте его вручную.");
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand-label">
          <span className="brand-dot" />
          PDF GENERATOR
        </div>

        <h1>
          Генератор <span>документов</span>
        </h1>

        <p>
  Заполните данные и получите готовый документ
  автоматически.
</p>

<div className="top-donation">
  💚 Понравился проект? Поддержите автора небольшим пожертвованием.
</div>
      </header>

      <main className="workspace">
        <section className="panel form-panel">
          <div className="section-heading">
            <div className="section-icon">✦</div>
            <div>
              <h2>Данные документа</h2>
              <p>Введите информацию ниже</p>
            </div>
          </div>

          <div className="field">
            <label htmlFor="name">ФИО</label>
            <input
              id="name"
              type="text"
              placeholder="Введите фамилию, имя и отчество"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="score">Количество баллов</label>
            <input
              id="score"
              type="number"
              placeholder="Введите количество баллов"
              value={score}
              onChange={(event) => setScore(event.target.value)}
            />
          </div>

          <div className="generation-status">
            <span className={`status-dot ${isGenerating ? "loading" : isReady ? "ready" : ""}`} />
            {isGenerating
              ? "Обновляем документ..."
              : isReady
                ? "Документ готов к скачиванию"
                : "Ожидаем заполнения данных"}
          </div>

          {error && <p className="error-message">{error}</p>}

          <button
            className="generate-button"
            onClick={handleDownload}
            disabled={!isReady || isGenerating}
          >
            <span>↓</span>
            {isGenerating ? "Создаём документ..." : "Скачать PDF"}
          </button>

          <p className="button-hint">
            Документ формируется автоматически при вводе данных
          </p>
        </section>

        <section className="panel preview-panel">
          <div className="preview-heading">
            <div>
              <h2>Предпросмотр</h2>
              <p>Так будет выглядеть ваш документ</p>
            </div>

            <div className={`preview-badge ${isReady ? "active" : ""}`}>
              {isReady ? "Готово" : "Просмотр"}
            </div>
          </div>

          <div className="preview-content">
            <PdfPreview fileUrl={pdfUrl} />
          </div>
        </section>
      </main>

      <section className="donation-section">
        <div className="donation-icon">♥</div>

        <div className="donation-text">
          <span className="donation-label">ПОДДЕРЖКА АВТОРА</span>
          <h2>Понравился генератор?</h2>
          <p>
            Вы можете поддержать дальнейшее развитие проекта
            небольшим пожертвованием. Любая поддержка очень ценна!
          </p>

          <div className="donation-payment">
            <div>
              <span className="payment-bank">СБЕР</span>
              <span className="payment-number">+7 (910) 161-59-96</span>
            </div>

            <button onClick={handleCopy} className="copy-button">
              {copied ? "Скопировано ✓" : "Скопировать номер"}
            </button>
          </div>

          <span className="donation-note">
            Добровольное пожертвование автору проекта
          </span>
        </div>
      </section>

      <footer className="footer">
        Создано с заботой о вашем времени
      </footer>
    </div>
  );
}

export default App;
