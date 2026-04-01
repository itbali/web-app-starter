import { Injectable, Inject, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { QUEUE_CONNECTION } from '../queue/queue.module';

export const VIDEO_QUEUE_NAME = 'video-processing';

export interface VideoJob {
  videoId: string;
  inputKey: string;    // S3 key of the uploaded video
  outputPrefix: string; // S3 key prefix for HLS output
}

@Injectable()
export class VideoService {
  private readonly logger = new Logger(VideoService.name);
  private readonly queue: Queue<VideoJob>;

  constructor(
    @Inject(QUEUE_CONNECTION)
    private readonly connection: { host: string; port: number; password?: string; db?: number },
  ) {
    this.queue = new Queue<VideoJob>(VIDEO_QUEUE_NAME, {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    });
  }

  async enqueueConversion(videoId: string, inputKey: string): Promise<string> {
    const outputPrefix = `videos/${videoId}/hls`;

    const job = await this.queue.add('convert-hls', {
      videoId,
      inputKey,
      outputPrefix,
    });

    this.logger.log(`Enqueued HLS conversion job ${job.id} for video ${videoId}`);
    return job.id!;
  }

  async getJobStatus(jobId: string) {
    const job = await this.queue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();
    return {
      id: job.id,
      state,
      progress: job.progress,
      data: job.data,
      failedReason: job.failedReason,
      finishedOn: job.finishedOn,
    };
  }
}
