import { z } from "zod";

const ConfigSchema = z.object({
  PORT: z.coerce.number().default(4000),
  FFMPEG_PATH: z.string().default("ffmpeg"),
  WORK_ROOT: z.string().default("/tmp/render-jobs"),
  OUTPUT_PUBLIC_BASE_URL: z.string().default("https://storage.example.com/outputs")
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export function getConfig(): AppConfig {
  return ConfigSchema.parse(process.env);
}
