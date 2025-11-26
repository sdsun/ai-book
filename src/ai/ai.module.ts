import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { ContextModule } from '../context/context.module';
import { ChaptersModule } from '../chapters/chapters.module';

@Module({
  imports: [ContextModule, ChaptersModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}