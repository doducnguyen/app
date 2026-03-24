import { createWriteStream } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import path from "node:path";

export async function ensureDirectory(dirPath: string): Promise<void> {
  await mkdir(dirPath, { recursive: true });
}

export async function downloadFromSignedUrl(url: string, destinationPath: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`);
  }

  await ensureDirectory(path.dirname(destinationPath));
  const writeStream = createWriteStream(destinationPath);
  await pipeline(Readable.fromWeb(response.body as globalThis.ReadableStream), writeStream);
}

export async function uploadToSignedUrl(url: string, filePath: string): Promise<void> {
  const file = await readFile(filePath);
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "video/mp4"
    },
    body: file
  });

  if (!response.ok) {
    throw new Error(`Failed to upload output: ${response.status} ${response.statusText}`);
  }
}
