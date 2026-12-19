const urlOrLegacyBrand = /(?:[a-z][a-z\d+.-]*:\/\/|mailto:|www\.)[^\s<>"']+|(?<![\p{L}\p{N}_@./-])nuar(?![\p{L}\p{N}_@/-]|\.[\p{L}\p{N}])/giu;

export function updateStudioBrand(text) {
  if (typeof text !== "string") return text;
  return text.replace(urlOrLegacyBrand, (match) => {
    if (match === "NUAR") return "NUARR";
    return match.toLowerCase() === "nuar" ? "Nuarr" : match;
  });
}

export function updateCmsStudioBrand(value) {
  if (typeof value === "string") return updateStudioBrand(value);
  if (Array.isArray(value)) return value.map(updateCmsStudioBrand);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, updateCmsStudioBrand(item)]),
    );
  }
  return value;
}
