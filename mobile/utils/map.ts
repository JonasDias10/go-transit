export const generatePolylineColorById = (id: string) => {
  const hash = Array.from(id)
    .map((char) => char.charCodeAt(0))
    .reduce((acc, val) => acc + val, 0);

  const vibrantColor = (hash & 0xffffff) + 0x555555;

  return `#${(vibrantColor & 0xffffff).toString(16).padStart(6, "0")}`;
};
