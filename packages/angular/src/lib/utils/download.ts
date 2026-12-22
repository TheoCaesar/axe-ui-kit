/** Saves text as a file on the user's computer. */
export function downloadText(doc: Document, text: string, fileName: string, type = "text/csv"): void {
  // The mark in front tells Excel that the file is UTF-8; without it "é" turns into "Ã©".
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: `${type};charset=utf-8` }));
  const link = doc.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
}
