import { Injectable, Inject, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import ffmpeg from 'fluent-ffmpeg';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { StorageService } from '../storage/storage.service';
import { VIDEO_QUEUE_NAME, VideoJob } from './video.service';
import { QUEUE_CONNECTION } from '../queue/queue.module';

@Injectable()
export class VideoProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(VideoProcessor.name);
  private worker!: Worker<VideoJob>;

  constructor(
    @Inject(QUEUE_CONNECTION)
    private readonly connection: { host: string; port: number; password?: string; db?: number },
    private readonly storage: StorageService,
  ) {}

  onModuleInit() {
    this.worker = new Worker<VideoJob>(
      VIDEO_QUEUE_NAME,
      async (job) => this.process(job),
      {
        connection: this.connection,
        concurrency: 1,
      },
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Job ${job.id} completed`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job ${job?.id} failed: ${err.message}`);
    });
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }

  private async process(job: Job<VideoJob>): Promise<void> {
    const { inputKey, outputPrefix } = job.data;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hls-'));

    try {
      // Download source video from S3
      await job.updateProgress(10);
      const { body } = await this.storage.download(inputKey);
      if (!body) throw new Error('Failed to download source video');

      const inputPath = path.join(tmpDir, 'input.mp4');
      const reader = body.getReader();
      const chunks: Uint8Array[] = [];
      let done = false;
      while (!done) {
        const result = await reader.read();
        done = result.done;
        if (result.value) chunks.push(result.value);
      }
      fs.writeFileSync(inputPath, Buffer.concat(chunks));

      await job.updateProgress(20);

      // Convert to HLS
      const outputDir = path.join(tmpDir, 'hls');
      fs.mkdirSync(outputDir, { recursive: true });

      await this.convertToHls(inputPath, outputDir);
      await job.updateProgress(70);

      // Upload HLS segments and playlist to S3
      const files = fs.readdirSync(outputDir);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const filePath = path.join(outputDir, file);
        const s3Key = `${outputPrefix}/${file}`;
        const contentType = file.endsWith('.m3u8')
          ? 'application/vnd.apple.mpegurl'
          : 'video/MP2T';

        await this.storage.upload(s3Key, fs.readFileSync(filePath), contentType);
        await job.updateProgress(70 + Math.round((i / files.length) * 25));
      }

      await job.updateProgress(100);
      this.logger.log(`HLS conversion complete for ${inputKey}`);
    } finally {
      // Cleanup temp files
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  private convertToHls(inputPath: string, outputDir: string): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          '-codec: copy',
          '-start_number 0',
          '-hls_time 6',
          '-hls_list_size 0',
          '-f hls',
        ])
        .output(path.join(outputDir, 'playlist.m3u8'))
        .on('end', () => resolve())
        .on('error', (err: Error) => reject(err))
        .run();
    });
  }
}
