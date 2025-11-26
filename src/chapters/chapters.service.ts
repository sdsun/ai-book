import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ChaptersService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async create(novelId: number, createChapterDto: CreateChapterDto) {
    const novel = await this.prisma.novel.findUnique({
      where: { id: novelId },
    });

    if (!novel) {
      throw new NotFoundException(`小说 #${novelId} 不存在`);
    }

    const existingChapter = await this.prisma.chapter.findFirst({
      where: {
        novelId,
        order: createChapterDto.order,
      },
    });

    if (existingChapter) {
      throw new Error(`该小说中已存在序号为 ${createChapterDto.order} 的章节`);
    }

    let summary = createChapterDto.summary;
    if (!summary) {
      summary = await this.aiService.generateSummary(createChapterDto.content);
    }

    return this.prisma.chapter.create({
      data: {
        ...createChapterDto,
        summary,
        novelId,
      },
    });
  }

  async findAllByNovel(novelId: number) {
    const novel = await this.prisma.novel.findUnique({
      where: { id: novelId },
    });

    if (!novel) {
      throw new NotFoundException(`小说 #${novelId} 不存在`);
    }

    return this.prisma.chapter.findMany({
      where: { novelId },
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: number) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id },
      include: {
        novel: true,
      },
    });

    if (!chapter) {
      throw new NotFoundException(`章节 #${id} 不存在`);
    }

    return chapter;
  }

  async update(id: number, updateData: Partial<CreateChapterDto>) {
    try {
      if (updateData.content && !updateData.summary) {
        updateData.summary = await this.aiService.generateSummary(
          updateData.content,
        );
      }

      return await this.prisma.chapter.update({
        where: { id },
        data: updateData,
      });
    } catch (error) {
      throw new NotFoundException(`章节 #${id} 不存在`);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.chapter.delete({
        where: { id },
      });
    } catch (error) {
      throw new NotFoundException(`章节 #${id} 不存在`);
    }
  }
}
