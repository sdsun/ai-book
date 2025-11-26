import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ChaptersService } from './chapters.service';
import { CreateChapterDto } from './dto/create-chapter.dto';

@Controller('novels/:novelId/chapters')
export class ChaptersController {
  constructor(private readonly chaptersService: ChaptersService) {}

  @Post()
  create(
    @Param('novelId', ParseIntPipe) novelId: number,
    @Body() createChapterDto: CreateChapterDto,
  ) {
    return this.chaptersService.create(novelId, createChapterDto);
  }

  @Get()
  findAllByNovel(@Param('novelId', ParseIntPipe) novelId: number) {
    return this.chaptersService.findAllByNovel(novelId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.chaptersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateData: Partial<CreateChapterDto>,
  ) {
    return this.chaptersService.update(id, updateData);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.chaptersService.remove(id);
  }
}
