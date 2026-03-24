import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { buildRenderPlan, CreateRenderJobInput } from "@app/media-core";
import { AppConfig } from "./config.js";
import { runFfmpeg } from "./ffmpeg.js";
import { downloadFromSignedUrl, ensureDirectory, uploadToSignedUrl } from "./io.js";
import { JobStore } from "./job-store.js";

export async function processJob(jobId: string, input: CreateRenderJobInput, store: JobStore, config: AppConfig): Promise<void> {
  const workDir = await mkdtemp(path.join(tmpdir(), `render-${jobId}-`));
  const normalizedVideoPaths = input.videos.map((_, index) => path.join(workDir, `normalized_${index}.mp4`));
  const narrationPath = input.narration?.signedUrl ? path.join(workDir, "narration.mp3") : undefined;
  const outputPath = path.join(workDir, "output.mp4");

  try {
    store.update(jobId, { status: "processing" });
    await ensureDirectory(config.WORK_ROOT);

    for (const [index, video] of input.videos.sort((a, b) => a.order - b.order).entries()) {
      await downloadFromSignedUrl(video.signedUrl, path.join(workDir, `input_${index}.mp4`));
    }

    if (input.narration?.signedUrl && narrationPath) {
      await downloadFromSignedUrl(input.narration.signedUrl, narrationPath);
    }

    const plan = buildRenderPlan(input, {
      workDir,
      normalizedVideoPaths,
      narrationPath,
      outputPath
    });

    for (const cmd of plan.normalizationCommands) {
      await runFfmpeg(config.FFMPEG_PATH, cmd.args);
    }

    await runFfmpeg(config.FFMPEG_PATH, plan.mergeCommand.args);

    const finalPath = plan.narrationCommand ? outputPath : plan.finalOutputPath;
    if (plan.narrationCommand) {
      await runFfmpeg(config.FFMPEG_PATH, plan.narrationCommand.args);
    }

    await uploadToSignedUrl(input.outputUploadSignedUrl, finalPath);
    store.update(jobId, {
      status: "completed",
      outputUrl: `${config.OUTPUT_PUBLIC_BASE_URL}/${jobId}.mp4`
    });
  } catch (error) {
    store.update(jobId, {
      status: "failed",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}
