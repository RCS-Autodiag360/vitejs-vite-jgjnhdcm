import jsPDF from "jspdf";

function toBase64(ab: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(ab);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
  // btoa is fine in browser
  return btoa(binary);
}

/**
 * Ensure Inter font (Unicode) is embedded in jsPDF and selected.
 * Put the files in: public/fonts/Inter-Regular.ttf and Inter-Bold.ttf
 */
export async function ensureInterFont(doc: jsPDF) {
  const anyDoc = doc as any;
  if (anyDoc.__interReady) {
    doc.setFont("Inter", "normal");
    return;
  }
  try {
    const base = (import.meta as any).env?.BASE_URL || "/";
    const [regResp, boldResp] = await Promise.all([
      fetch(base + "fonts/Inter-Regular.ttf"),
      fetch(base + "fonts/Inter-Bold.ttf"),
    ]);
    const [reg, bold] = await Promise.all([regResp.arrayBuffer(), boldResp.arrayBuffer()]);
    doc.addFileToVFS("Inter-Regular.ttf", toBase64(reg));
    doc.addFileToVFS("Inter-Bold.ttf", toBase64(bold));
    doc.addFont("Inter-Regular.ttf", "Inter", "normal");
    doc.addFont("Inter-Bold.ttf", "Inter", "bold");
    doc.setFont("Inter", "normal");
    anyDoc.__interReady = true;
  } catch (e) {
    console.warn("[pdf] Impossible de charger Inter.ttf depuis /public/fonts. On reste sur Helvetica.", e);
  }
}
