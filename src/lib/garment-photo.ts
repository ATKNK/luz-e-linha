/** Normalize the transparent garment onto a consistent square without stretching it. */
export async function prepareGarmentPhoto(file: File): Promise<string> {
  const { removeBackground } = await import("@imgly/background-removal");
  const blob = await removeBackground(file);
  const bitmap = await createImageBitmap(blob);
  try {
    const source = document.createElement("canvas");
    source.width = bitmap.width;
    source.height = bitmap.height;
    const sourceContext = source.getContext("2d");
    if (!sourceContext) throw new Error("Não foi possível preparar a foto.");
    sourceContext.drawImage(bitmap, 0, 0);
    const pixels = sourceContext.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let left = bitmap.width,
      top = bitmap.height,
      right = -1,
      bottom = -1;
    for (let y = 0; y < bitmap.height; y++) {
      for (let x = 0; x < bitmap.width; x++) {
        const alpha = pixels[(y * bitmap.width + x) * 4 + 3];
        if (alpha !== undefined && alpha > 24) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
    }
    if (right < left || bottom < top)
      throw new Error("Não encontramos uma peça na foto. Tente outra imagem.");
    const width = right - left + 1,
      height = bottom - top + 1;
    const target = document.createElement("canvas");
    target.width = 768;
    target.height = 768;
    const context = target.getContext("2d");
    if (!context) throw new Error("Não foi possível preparar a foto.");
    const scale = 640 / Math.max(width, height);
    context.drawImage(
      source,
      left,
      top,
      width,
      height,
      (768 - width * scale) / 2,
      (768 - height * scale) / 2,
      width * scale,
      height * scale,
    );
    return target.toDataURL("image/png");
  } finally {
    bitmap.close();
  }
}
