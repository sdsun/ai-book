import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ContextBuilderService {
  constructor(private prisma: PrismaService) {}

  async buildContextForNewChapter(
    novelId: number,
    currentOutline?: string,
  ): Promise<string> {
    const novel = await this.prisma.novel.findUnique({
      where: { id: novelId },
    });

    if (!novel) {
      throw new NotFoundException(`小说 #${novelId} 不存在`);
    }

    const recentChapters = await this.prisma.chapter.findMany({
      where: { novelId },
      orderBy: { order: 'desc' },
      take: 3,
      select: {
        title: true,
        summary: true,
        order: true,
      },
    });

    let context = `小说标题：《${novel.title}》\n`;

    if (novel.description) {
      context += `小说简介：${novel.description}\n`;
    }

    if (novel.genre) {
      context += `小说类型：${novel.genre}\n`;
    }

    context += '\n=== 近期情节回顾 ===\n';

    if (recentChapters.length > 0) {
      recentChapters.reverse().forEach((chapter) => {
        context += `第${chapter.order}章《${chapter.title}》：${chapter.summary || '暂无摘要'}\n`;
      });
    } else {
      context += '这是小说的开篇，请开始创作第一章。\n';
    }

    if (currentOutline) {
      context += `\n=== 本章创作指引 ===\n${currentOutline}\n`;
    }

    context += '\n=== 创作要求 ===\n';
    context += '1. 严格保持人物性格和故事背景的一致性\n';
    context += '2. 情节发展要自然流畅\n';
    context += '3. 语言要符合小说类型特点\n';
    context += '4. 章节内容要完整，有起承转合\n';

    return context;
  }

  async buildContextForRewrite(
    chapterId: number,
    style?: string,
  ): Promise<string> {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        novel: true,
      },
    });

    if (!chapter) {
      throw new NotFoundException(`章节 #${chapterId} 不存在`);
    }

    let context = `小说标题：《${chapter.novel.title}》\n`;
    context += `章节标题：《${chapter.title}》\n`;
    context += `原内容：\n${chapter.content}\n\n`;

    if (style) {
      context += `请用${style}的风格重写以上内容。`;
    } else {
      context += '请对以上内容进行优化改写，保持核心情节不变。';
    }

    return context;
  }
}
