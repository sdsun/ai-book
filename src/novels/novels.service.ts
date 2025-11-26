import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNovelDto } from './dto/create-novel.dto';
// import { UpdateNovelDto } from './dto/update-novel.dto';

@Injectable()
export class NovelsService {
  constructor(private prisma: PrismaService) {}

  async create(createNovelDto: CreateNovelDto) {
    return this.prisma.novel.create({
      data: createNovelDto,
    });
  }

  async findAll() {
    return this.prisma.novel.findMany({
      include: {
        chapters: {
          orderBy: {
            order: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const novel = await this.prisma.novel.findUnique({
      where: { id },
      include: {
        chapters: {
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!novel) {
      throw new NotFoundException(`小说 #${id} 不存在`);
    }

    return novel;
  }

  // async update(id: number, updateNovelDto: UpdateNovelDto) {
  //   try {
  //     return await this.prisma.novel.update({
  //       where: { id },
  //       data: updateNovelDto,
  //     });
  //   } catch (error) {
  //     throw new NotFoundException(`小说 #${id} 不存在`);
  //   }
  // }

  async remove(id: number) {
    try {
      return await this.prisma.novel.delete({
        where: { id },
      });
    } catch (error) {
      throw new NotFoundException(`小说 #${id} 不存在`);
    }
  }
}
