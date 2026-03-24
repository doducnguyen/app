import { describe, expect, it } from "vitest";
import { validateCreateRenderJobInput } from "@app/media-core";

const validInput = {
  videos: [
    { id: "a", signedUrl: "https://example.com/a", order: 0 },
    { id: "b", signedUrl: "https://example.com/b", order: 1 }
  ],
  effectMode: "cut" as const,
  narrationMode: "none" as const,
  outputUploadSignedUrl: "https://example.com/upload"
};

describe("validateCreateRenderJobInput", () => {
  it("accepts valid payload", () => {
    const result = validateCreateRenderJobInput(validInput);
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it("requires narration for mix mode", () => {
    const result = validateCreateRenderJobInput({ ...validInput, narrationMode: "mix" as const });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.field === "narration.signedUrl")).toBe(true);
  });

  it("rejects duplicate order", () => {
    const result = validateCreateRenderJobInput({
      ...validInput,
      videos: [
        { id: "a", signedUrl: "https://example.com/a", order: 0 },
        { id: "b", signedUrl: "https://example.com/b", order: 0 }
      ]
    });

    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.message.includes("unique"))).toBe(true);
  });
});
