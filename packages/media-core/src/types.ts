export type EffectMode = "none" | "cut" | "fade";
export type NarrationMode = "none" | "replace" | "mix";
export type JobStatus = "queued" | "processing" | "completed" | "failed";

export interface VideoInput {
  id: string;
  signedUrl: string;
  order: number;
}

export interface NarrationInput {
  signedUrl: string;
}

export interface CreateRenderJobInput {
  videos: VideoInput[];
  effectMode: EffectMode;
  narrationMode: NarrationMode;
  narration?: NarrationInput;
  outputUploadSignedUrl: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface RenderPaths {
  workDir: string;
  normalizedVideoPaths: string[];
  narrationPath?: string;
  outputPath: string;
}

export interface FfmpegCommand {
  args: string[];
  description: string;
}

export interface RenderPlan {
  sortedVideos: VideoInput[];
  normalizationCommands: FfmpegCommand[];
  mergeCommand: FfmpegCommand;
  narrationCommand?: FfmpegCommand;
  finalOutputPath: string;
}
