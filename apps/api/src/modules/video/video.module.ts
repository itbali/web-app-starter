import { Module } from '@nestjs/common';
import { VideoService } from './video.service';
import { VideoProcessor } from './video.processor';

@Module({
  providers: [VideoService, VideoProcessor],
  exports: [VideoService],
})
export class VideoModule {}
