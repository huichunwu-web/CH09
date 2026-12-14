import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export async function exportReportNodesToPdf(
  pageElements: HTMLElement[],
  fileName: string
): Promise<void> {
  if (!pageElements.length) {
    throw new Error('找不到可輸出的報告頁面內容');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;

  for (let i = 0; i < pageElements.length; i += 1) {
    const el = pageElements[i];
    const dataUrl = await toPng(el, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    const imgProps = pdf.getImageProperties(dataUrl);
    const ratio = Math.min(pageWidthMm / imgProps.width, pageHeightMm / imgProps.height);
    const renderWidth = imgProps.width * ratio;
    const renderHeight = imgProps.height * ratio;

    pdf.addImage(dataUrl, 'PNG', 0, 0, renderWidth, renderHeight, undefined, 'FAST');
  }

  pdf.save(fileName);
}
