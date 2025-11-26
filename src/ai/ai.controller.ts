import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AiService } from './ai.service';
import { ContextBuilderService } from '../context/context-builder.service';
import { ChaptersService } from '../chapters/chapters.service';
import {
  GenerateChapterDto,
  RewriteChapterDto,
  TranslateChapterDto,
} from './dto/generate-chapter.dto';

class NovelNotFoundError extends Error {
  constructor(novelId: number) {
    super(`小说 #${novelId} 不存在`);
    this.name = 'NovelNotFoundError';
  }
}

class ChapterNotFoundError extends Error {
  constructor(chapterId: number) {
    super(`章节 #${chapterId} 不存在`);
    this.name = 'ChapterNotFoundError';
  }
}

@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly contextBuilder: ContextBuilderService,
    private readonly chaptersService: ChaptersService,
  ) {}

  @Post('generate-chapter')
  async generateChapter(@Body() generateChapterDto: GenerateChapterDto) {
    try {
      const { novelId, outline, chapterTitle } = generateChapterDto;

      const context = await this.contextBuilder.buildContextForNewChapter(
        novelId,
        outline,
      );

      let prompt = context;
      if (chapterTitle) {
        prompt += `\n\n本章标题建议：《${chapterTitle}》\n请开始创作：`;
      } else {
        prompt += `\n\n请为下一章创作合适的内容，并给出恰当的章节标题：`;
      }

      const generatedContent =
        await this.aiService.generateChapterContent(prompt);

      return {
        success: true,
        data: {
          content: generatedContent,
        },
      };
    } catch (error: unknown) {
      if (error instanceof NovelNotFoundError) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      if (error instanceof Error) {
        throw new HttpException(
          error.message || '生成章节失败',
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException('生成章节失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('rewrite-chapter')
  async rewriteChapter(@Body() rewriteChapterDto: RewriteChapterDto) {
    try {
      const { chapterId, style } = rewriteChapterDto;

      const context = await this.contextBuilder.buildContextForRewrite(
        chapterId,
        style,
      );

      const rewrittenContent = await this.aiService.rewriteContent(
        context,
        style,
      );

      return {
        success: true,
        data: {
          content: rewrittenContent,
        },
      };
    } catch (error: unknown) {
      if (error instanceof ChapterNotFoundError) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      if (error instanceof Error) {
        throw new HttpException(
          error.message || '重写章节失败',
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException('重写章节失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('translate-chapter')
  async translateChapter(@Body() translateChapterDto: TranslateChapterDto) {
    try {
      const { chapterId } = translateChapterDto;

      const chapter = await this.chaptersService.findOne(chapterId);

      const translatedContent = await this.aiService.generateTranslation(
        chapter.content,
      );

      return {
        success: true,
        data: {
          original: chapter.content,
          translation: translatedContent,
          chapterTitle: chapter.title,
        },
      };
    } catch (error: unknown) {
      if (error instanceof ChapterNotFoundError) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      if (error instanceof Error) {
        throw new HttpException(
          error.message || '翻译章节失败',
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException('翻译章节失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
