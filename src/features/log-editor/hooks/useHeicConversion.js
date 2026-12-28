import heic2any from "heic2any";
import { useState } from "react";
import { splitFileName } from "@/features/log-editor/utils/fileNames";

const HEIC_TYPES = ["image/heic", "image/heif"];

export const useHeicConversion = () => {
  // Counted, since several files can convert at once
  const [pending, setPending] = useState(0);

  // Returns other files, and those that fail to convert, as they are
  const convertHeicToJpeg = async (file) => {
    if (!HEIC_TYPES.includes(file.type)) {
      return file;
    }
    setPending((count) => count + 1);
    try {
      const convertedBlob = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 1
      });
      return new File(
        [convertedBlob],
        `${splitFileName(file.name).name}.jpeg`,
        {
          type: "image/jpeg",
          lastModified: file.lastModified
        }
      );
    } catch (error) {
      console.error("Error converting HEIC to JPEG:", error);
      return file;
    } finally {
      setPending((count) => count - 1);
    }
  };

  return { convertHeicToJpeg, isConvertingFile: pending > 0 };
};
