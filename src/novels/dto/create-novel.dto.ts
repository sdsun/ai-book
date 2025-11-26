import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateNovelDto {
  @IsString()
  @IsNotEmpty({ message: '小说标题不能为空' })
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  genre?: string;
}