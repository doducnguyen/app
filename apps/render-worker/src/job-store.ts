import { RenderJob } from "./types.js";

export class JobStore {
  private readonly jobs = new Map<string, RenderJob>();

  create(job: RenderJob): void {
    this.jobs.set(job.id, job);
  }

  get(jobId: string): RenderJob | undefined {
    return this.jobs.get(jobId);
  }

  update(jobId: string, patch: Partial<RenderJob>): RenderJob | undefined {
    const current = this.jobs.get(jobId);
    if (!current) return undefined;

    const updated: RenderJob = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString()
    };

    this.jobs.set(jobId, updated);
    return updated;
  }
}
