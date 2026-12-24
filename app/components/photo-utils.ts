const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;
const OUTPUT_QUALITY = 0.82;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No pudimos leer la imagen. Prueba con otra foto."));
    };
    image.src = objectUrl;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("No pudimos preparar la vista previa."));
    };
    reader.readAsDataURL(file);
  });
}

type PreparePhotoOptions = {
  maxSide: number;
  name: string;
};

export async function preparePhotoImage(file: File, { maxSide, name }: PreparePhotoOptions) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecciona una imagen válida para continuar.");
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("La imagen es demasiado grande. Elige una menor a 15 MB.");
  }

  const image = await loadImage(file);

  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("No pudimos leer la imagen. Prueba con otra foto.");
  }

  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Tu navegador no permite procesar imágenes.");
  }

  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), "image/jpeg", OUTPUT_QUALITY);
  });

  if (!blob) {
    throw new Error("No pudimos procesar la imagen.");
  }

  if (blob.size > MAX_OUTPUT_BYTES) {
    throw new Error("La imagen sigue siendo demasiado grande. Prueba con otra.");
  }

  const processedFile = new File([blob], `${name}.jpg`, {
    type: "image/jpeg",
    lastModified: 0,
  });

  return {
    file: processedFile,
    previewUrl: await readAsDataUrl(processedFile),
  };
}
