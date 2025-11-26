import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateChapterDto {
  @IsString()
  @IsNotEmpty({ message: '章节标题不能为空' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: '章节内容不能为空' })
  content: string;

  @IsNumber()
  @IsNotEmpty({ message: '章节序号不能为空' })
  order: number;

  @IsString()
  @IsOptional()
  summary?: string;
}