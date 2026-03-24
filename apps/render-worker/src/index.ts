import express from "express";
import { v4 as uuidv4 } from "uuid";
import { validateCreateRenderJobInput } from "@app/media-core";
import { getConfig } from "./config.js";
import { JobStore } from "./job-store.js";
import { processJob } from "./worker.js";

const config = getConfig();
const store = new JobStore();
const app = express();

app.use(express.json({ limit: "5mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "render-worker" });
});

app.post("/v1/jobs", async (req, res) => {
  const payload = req.body;
  const validation = validateCreateRenderJobInput(payload);
  if (!validation.valid) {
    res.status(400).json({
      error: "Validation failed",
      issues: validation.issues
    });
    return;
  }

  const jobId = uuidv4();
  const now = new Date().toISOString();

  store.create({
    id: jobId,
    status: "queued",
    createdAt: now,
    updatedAt: now,
    input: payload
  });

  processJob(jobId, payload, store, config).catch((err) => {
    store.update(jobId, {
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown processing error"
    });
  });

  res.status(202).json({
    jobId,
    status: "queued"
  });
});

app.get("/v1/jobs/:jobId", (req, res) => {
  const job = store.get(req.params.jobId);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  res.status(200).json({
    jobId: job.id,
    status: job.status,
    outputUrl: job.outputUrl,
    error: job.error,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt
  });
});

app.listen(config.PORT, () => {
  console.log(`Render worker listening on port ${config.PORT}`);
});
