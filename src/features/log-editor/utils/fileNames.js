// The extension includes its dot, and is empty for names like README or .env
export const splitFileName = (fileName) => {
  const lastDot = fileName.lastIndexOf(".");
  return lastDot > 0
    ? {
        name: fileName.slice(0, lastDot),
        extension: fileName.slice(lastDot).toLowerCase()
      }
    : { name: fileName, extension: "" };
};

export const withUniqueName = (file) => {
  const { name, extension } = splitFileName(file.name);
  return new File([file], `${name}-${Date.now()}${extension}`, {
    type: file.type,
    lastModified: file.lastModified
  });
};
