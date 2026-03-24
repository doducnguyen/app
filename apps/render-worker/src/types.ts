import { CreateRenderJobInput, JobStatus } from "@app/media-core";

export interface RenderJob {
  id: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  input: CreateRenderJobInput;
  outputUrl?: string;
  error?: string;
}
