import { CreateRenderJobInput, FfmpegCommand, RenderPaths, RenderPlan, VideoInput } from "./types.js";

function sortedVideos(videos: VideoInput[]): VideoInput[] {
  return [...videos].sort((a, b) => a.order - b.order);
}

function createNormalizationCommand(inputPath: string, outputPath: string): FfmpegCommand {
  return {
    description: `Normalize ${inputPath}`,
    args: [
      "-y",
      "-i",
      inputPath,
      "-vf",
      "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
      "-r",
      "30",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-ar",
      "48000",
      "-ac",
      "2",
      outputPath
    ]
  };
}

function createConcatCommand(normalizedPaths: string[], mergedOutputPath: string, effectMode: CreateRenderJobInput["effectMode"]): FfmpegCommand {
  if (effectMode === "fade" && normalizedPaths.length > 1) {
    const args: string[] = ["-y"];
    normalizedPaths.forEach((path) => args.push("-i", path));

    let videoChain = "";
    let audioChain = "";
    for (let index = 0; index < normalizedPaths.length; index += 1) {
      videoChain += `[${index}:v]settb=AVTB[v${index}];`;
      audioChain += `[${index}:a]asetpts=PTS-STARTPTS[a${index}];`;
    }

    let currentVideo = "v0";
    let currentAudio = "a0";

    for (let index = 1; index < normalizedPaths.length; index += 1) {
      const vOut = `vxf${index}`;
      const aOut = `axf${index}`;
      videoChain += `[${currentVideo}][v${index}]xfade=transition=fade:duration=0.5:offset=${2 * index}[${vOut}];`;
      audioChain += `[${currentAudio}][a${index}]acrossfade=d=0.5[${aOut}];`;
      currentVideo = vOut;
      currentAudio = aOut;
    }

    const filterComplex = `${videoChain}${audioChain}`;

    args.push(
      "-filter_complex",
      filterComplex,
      "-map",
      `[${currentVideo}]`,
      "-map",
      `[${currentAudio}]`,
      "-c:v",
      "libx264",
      "-c:a",
      "aac",
      mergedOutputPath
    );

    return { description: "Merge normalized videos with fade transitions", args };
  }

  const filterComplex = `${normalizedPaths.map((_, i) => `[${i}:v][${i}:a]`).join("")}concat=n=${normalizedPaths.length}:v=1:a=1[outv][outa]`;
  const args: string[] = ["-y"];
  normalizedPaths.forEach((path) => args.push("-i", path));
  args.push(
    "-filter_complex",
    filterComplex,
    "-map",
    "[outv]",
    "-map",
    "[outa]",
    "-c:v",
    "libx264",
    "-c:a",
    "aac",
    mergedOutputPath
  );

  return {
    description: effectMode === "cut" ? "Merge normalized videos with hard cuts" : "Merge normalized videos without effects",
    args
  };
}

function createNarrationCommand(mode: CreateRenderJobInput["narrationMode"], mergedVideoPath: string, narrationPath: string, outputPath: string): FfmpegCommand {
  if (mode === "replace") {
    return {
      description: "Replace original audio with narration",
      args: ["-y", "-i", mergedVideoPath, "-i", narrationPath, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-shortest", outputPath]
    };
  }

  return {
    description: "Mix original audio with narration",
    args: [
      "-y",
      "-i",
      mergedVideoPath,
      "-i",
      narrationPath,
      "-filter_complex",
      "[0:a][1:a]amix=inputs=2:weights=1 1:duration=shortest[mixout]",
      "-map",
      "0:v:0",
      "-map",
      "[mixout]",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-shortest",
      outputPath
    ]
  };
}

export function buildRenderPlan(input: CreateRenderJobInput, paths: RenderPaths): RenderPlan {
  const orderedVideos = sortedVideos(input.videos);
  const normalizationCommands = orderedVideos.map((_, index) => createNormalizationCommand(`${paths.workDir}/input_${index}.mp4`, paths.normalizedVideoPaths[index]!));

  const intermediateMerged = `${paths.workDir}/merged.mp4`;
  const mergeCommand = createConcatCommand(paths.normalizedVideoPaths, intermediateMerged, input.effectMode);

  let narrationCommand: FfmpegCommand | undefined;
  if (input.narrationMode !== "none" && paths.narrationPath) {
    narrationCommand = createNarrationCommand(input.narrationMode, intermediateMerged, paths.narrationPath, paths.outputPath);
  }

  return {
    sortedVideos: orderedVideos,
    normalizationCommands,
    mergeCommand,
    narrationCommand,
    finalOutputPath: narrationCommand ? paths.outputPath : intermediateMerged
  };
}
