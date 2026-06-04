export function validateCaption(text: string) {
  if (text.length > 300) return "Caption must be under 300 characters.";
  return "";
}

export function validateImage(file: File | null) {
  if (!file) return "Please select an image.";
  if (!file.type.startsWith("image/")) return "Please select an image file.";
  if (file.size > 5 * 1024 * 1024) return "Image must be smaller than 5MB.";
  return "";
}
