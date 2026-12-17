import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

export function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "keepsake";
}

function cleanFilenameToken(val: string, fallback: string): string {
  const cleaned = val
    .trim()
    .replace(/[₹]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || fallback;
}

export function buildKeepsakeDownloadFilename(params: {
  girlName?: string;
  boyName?: string;
  keepsakeName?: string;
  extension: "pdf" | "png";
}): string {
  const girl = cleanFilenameToken(params.girlName ?? "", "Laila");
  const boy = cleanFilenameToken(params.boyName ?? "", "Majnu");
  const keepsake = cleanFilenameToken(params.keepsakeName ?? "", "Keepsake");
  return `LailaxMajnu-${girl}x${boy}-${keepsake}.${params.extension}`;
}

async function waitForWebFonts(): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font loading rejects
    }
  }
}

function isLikelyInAppOrTouchBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|WhatsApp|Line|wv/i.test(navigator.userAgent);
}

async function deliverBlob(blob: Blob, filename: string, title: string): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    typeof File !== "undefined" &&
    isLikelyInAppOrTouchBrowser() &&
    typeof navigator.canShare === "function"
  ) {
    try {
      const file = new File([blob], filename, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = objectUrl;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
}

export async function exportElementToPng(
  element: HTMLElement,
  filename: string
): Promise<void> {
  await waitForWebFonts();
  const rect = element.getBoundingClientRect();
  const targetWidth = Math.max(element.offsetWidth || 0, Math.round(rect.width));
  const targetHeight = Math.max(element.offsetHeight || 0, Math.round(rect.height));
  const pixelRatio = targetWidth > 0 && targetWidth < 540 ? Math.ceil(1080 / targetWidth) : 2;

  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio,
    width: targetWidth > 0 ? targetWidth : undefined,
    height: targetHeight > 0 ? targetHeight : undefined,
    skipFonts: false,
  });

  const finalName = filename.endsWith(".png") ? filename : `${filename}.png`;
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  await deliverBlob(blob, finalName, "Love Karlo Keepsake Card (1080p)");
}

function addImageCenteredOnPdfPage(
  pdf: jsPDF,
  dataUrl: string,
  backgroundHex: string
): void {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  pdf.setFillColor(backgroundHex);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  const imgProps = pdf.getImageProperties(dataUrl);
  const marginMm = 12;
  const maxWidth = pageWidth - marginMm * 2;
  const maxHeight = pageHeight - marginMm * 2;

  let renderWidth = maxWidth;
  let renderHeight = (imgProps.height * renderWidth) / imgProps.width;
  if (renderHeight > maxHeight) {
    renderHeight = maxHeight;
    renderWidth = (imgProps.width * renderHeight) / imgProps.height;
  }

  const x = (pageWidth - renderWidth) / 2;
  const y = Math.max(marginMm, (pageHeight - renderHeight) / 2);

  pdf.addImage(dataUrl, "PNG", x, y, renderWidth, renderHeight, undefined, "MEDIUM");
}

function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

export async function exportElementToA4Pdf(
  element: HTMLElement,
  filename: string,
  backgroundHex = "#0B0406"
): Promise<void> {
  await waitForWebFonts();
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 3,
    backgroundColor: backgroundHex,
    skipFonts: false,
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const imgProps = pdf.getImageProperties(dataUrl);
  const marginMm = 12;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxWidth = pageWidth - marginMm * 2;
  const maxHeight = pageHeight - marginMm * 2;
  const fullHeightAtMaxWidth = (imgProps.height * maxWidth) / imgProps.width;

  // Paginate tall outputs (25-card sheets, 12-month calendars) across A4 pages cleanly
  if (fullHeightAtMaxWidth > maxHeight * 1.15 && typeof document !== "undefined") {
    const img = await loadImageFromDataUrl(dataUrl);
    const slicePxHeight = Math.max(
      200,
      Math.floor((img.width * maxHeight) / maxWidth)
    );
    let offsetY = 0;
    let pageIdx = 0;

    while (offsetY < img.height) {
      if (pageIdx > 0) pdf.addPage("a4", "portrait");
      const currentHeight = Math.min(slicePxHeight, img.height - offsetY);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = currentHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = backgroundHex;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(
          img,
          0,
          offsetY,
          img.width,
          currentHeight,
          0,
          0,
          img.width,
          currentHeight
        );
        const sliceDataUrl = canvas.toDataURL("image/png");
        pdf.setFillColor(backgroundHex);
        pdf.rect(0, 0, pageWidth, pageHeight, "F");
        const sliceMmHeight = (currentHeight * maxWidth) / img.width;
        pdf.addImage(sliceDataUrl, "PNG", marginMm, marginMm, maxWidth, sliceMmHeight, undefined, "MEDIUM");
      }
      offsetY += currentHeight;
      pageIdx++;
    }
  } else {
    addImageCenteredOnPdfPage(pdf, dataUrl, backgroundHex);
  }

  const finalName = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  const pdfBlob = pdf.output("blob");
  await deliverBlob(pdfBlob, finalName, "Love Karlo Keepsake PDF");
}

export async function exportElementsToMultiPageA4Pdf(
  elements: HTMLElement[],
  filename: string,
  backgroundHex = "#0B0406"
): Promise<void> {
  if (elements.length === 0) return;
  await waitForWebFonts();

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  for (let i = 0; i < elements.length; i++) {
    if (i > 0) pdf.addPage("a4", "portrait");
    const dataUrl = await toPng(elements[i], {
      cacheBust: true,
      pixelRatio: 3,
      backgroundColor: backgroundHex,
      skipFonts: false,
    });
    addImageCenteredOnPdfPage(pdf, dataUrl, backgroundHex);
  }

  const finalName = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  const pdfBlob = pdf.output("blob");
  await deliverBlob(pdfBlob, finalName, "Love Karlo Multi-Page PDF");
}
