import { CreateRenderJobInput, ValidationResult } from "./types.js";

const VALID_EFFECTS = new Set(["none", "cut", "fade"]);
const VALID_NARRATION = new Set(["none", "replace", "mix"]);

export function validateCreateRenderJobInput(input: CreateRenderJobInput): ValidationResult {
  const issues: ValidationResult["issues"] = [];

  if (!Array.isArray(input.videos) || input.videos.length === 0) {
    issues.push({ field: "videos", message: "At least one video is required." });
  }

  const seenOrders = new Set<number>();

  input.videos?.forEach((video, index) => {
    if (!video?.id) issues.push({ field: `videos[${index}].id`, message: "id is required." });
    if (!video?.signedUrl) {
      issues.push({ field: `videos[${index}].signedUrl`, message: "signedUrl is required." });
    }
    if (!Number.isInteger(video?.order) || video.order < 0) {
      issues.push({ field: `videos[${index}].order`, message: "order must be a non-negative integer." });
    } else if (seenOrders.has(video.order)) {
      issues.push({ field: `videos[${index}].order`, message: "order values must be unique." });
    } else {
      seenOrders.add(video.order);
    }
  });

  if (!VALID_EFFECTS.has(input.effectMode)) {
    issues.push({ field: "effectMode", message: "effectMode must be one of none|cut|fade." });
  }

  if (!VALID_NARRATION.has(input.narrationMode)) {
    issues.push({ field: "narrationMode", message: "narrationMode must be one of none|replace|mix." });
  }

  const narrationRequired = input.narrationMode === "replace" || input.narrationMode === "mix";
  if (narrationRequired && !input.narration?.signedUrl) {
    issues.push({ field: "narration.signedUrl", message: "narration signedUrl is required when narrationMode is replace or mix." });
  }

  if (!input.outputUploadSignedUrl) {
    issues.push({ field: "outputUploadSignedUrl", message: "outputUploadSignedUrl is required." });
  }

  return { valid: issues.length === 0, issues };
}
