import { IsString, IsNumber, IsOptional } from 'class-validator';

export class GenerateChapterDto {
  @IsNumber()
  novelId: number;

  @IsString()
  @IsOptional()
  outline?: string;

  @IsString()
  @IsOptional()
  chapterTitle?: string;
}

export class RewriteChapterDto {
  @IsNumber()
  chapterId: number;

  @IsString()
  @IsOptional()
  style?: string;
}

export class TranslateChapterDto {
  @IsNumber()
  chapterId: number;
}
