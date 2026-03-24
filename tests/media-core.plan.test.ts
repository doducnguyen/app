import { describe, expect, it } from "vitest";
import { buildRenderPlan, CreateRenderJobInput } from "@app/media-core";

const baseInput: CreateRenderJobInput = {
  videos: [
    { id: "v2", signedUrl: "https://example.com/2", order: 2 },
    { id: "v1", signedUrl: "https://example.com/1", order: 1 }
  ],
  effectMode: "none",
  narrationMode: "none",
  outputUploadSignedUrl: "https://example.com/upload"
};

describe("buildRenderPlan", () => {
  it("sorts videos and builds concat command", () => {
    const plan = buildRenderPlan(baseInput, {
      workDir: "/tmp/job",
      normalizedVideoPaths: ["/tmp/job/n1.mp4", "/tmp/job/n2.mp4"],
      outputPath: "/tmp/job/out.mp4"
    });

    expect(plan.sortedVideos.map((v) => v.id)).toEqual(["v1", "v2"]);
    expect(plan.normalizationCommands).toHaveLength(2);
    expect(plan.mergeCommand.args.join(" ")).toContain("concat=n=2:v=1:a=1");
    expect(plan.narrationCommand).toBeUndefined();
  });

  it("builds fade merge command when effectMode=fade", () => {
    const plan = buildRenderPlan({ ...baseInput, effectMode: "fade" }, {
      workDir: "/tmp/job",
      normalizedVideoPaths: ["/tmp/job/n1.mp4", "/tmp/job/n2.mp4"],
      outputPath: "/tmp/job/out.mp4"
    });

    expect(plan.mergeCommand.args.join(" ")).toContain("xfade=transition=fade");
    expect(plan.mergeCommand.args.join(" ")).toContain("acrossfade=d=0.5");
  });

  it("builds narration mix command", () => {
    const plan = buildRenderPlan(
      {
        ...baseInput,
        narrationMode: "mix",
        narration: { signedUrl: "https://example.com/narration.mp3" }
      },
      {
        workDir: "/tmp/job",
        normalizedVideoPaths: ["/tmp/job/n1.mp4", "/tmp/job/n2.mp4"],
        narrationPath: "/tmp/job/narration.mp3",
        outputPath: "/tmp/job/out.mp4"
      }
    );

    expect(plan.narrationCommand).toBeDefined();
    expect(plan.narrationCommand?.args.join(" ")).toContain("amix=inputs=2");
  });
});
