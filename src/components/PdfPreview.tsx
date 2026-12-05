
import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Подключаем PDF.js к Web Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface PdfPreviewProps {
  fileUrl: string;
}

function PdfPreview({ fileUrl }: PdfPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coordinates, setCoordinates] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let renderTask: pdfjsLib.RenderTask | null = null;

    async function renderPdf() {
      try {
        loadingTask = pdfjsLib.getDocument({
          url: fileUrl,
        });

        const pdf = await loadingTask.promise;

        if (cancelled) return;

        const page = await pdf.getPage(1);

        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        if (!context) return;

        const viewport = page.getViewport({ scale: 1.2 });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
        } as Parameters<typeof page.render>[0]);

        await renderTask.promise;
      } catch (error) {
        if (!cancelled) {
          console.error("Ошибка отображения PDF:", error);
        }
      }
    }

    renderPdf();

    return () => {
      cancelled = true;

      if (renderTask) {
        renderTask.cancel();
      }

      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [fileUrl]);


  
  return (
    <div className="pdf-preview">
      <div style={{ position: "relative" }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );


}

export default PdfPreview;
