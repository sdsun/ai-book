import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

class AIError extends Error {
  constructor(
    message: string,
    public readonly originalError?: unknown,
  ) {
    super(message);
    this.name = 'AIError';
  }
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private deepseek: OpenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get('deepseek.apiKey');
    const baseURL = this.configService.get('deepseek.baseURL');

    if (!apiKey) {
      throw new Error('DeepSeek API Key 未配置');
    }

    this.deepseek = new OpenAI({
      apiKey,
      baseURL: baseURL || 'https://api.deepseek.com/v1',
    });
  }

  async generateContent(
    prompt: string,
    systemPrompt?: string,
    maxTokens = 4000,
    temperature = 0.7,
  ): Promise<string> {
    try {
      const messages: Array<{ role: 'system' | 'user'; content: string }> = [];
      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt,
        });
      }
      messages.push({
        role: 'user',
        content: prompt,
      });

      const completion = await this.deepseek.chat.completions.create({
        model: 'deepseek-chat',
        messages,
        max_tokens: maxTokens,
        temperature,
        stream: false,
      });

      const content = completion.choices[0]?.message?.content?.trim();

      if (!content) {
        throw new AIError('AI返回内容为空');
      }

      return content;
    } catch (error: unknown) {
      this.logger.error('DeepSeek API调用失败:', error);

      if (error instanceof AIError) {
        throw new HttpException(
          `AI服务错误: ${error.message}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      if (error instanceof Error) {
        throw new HttpException(
          `AI服务调用失败: ${error.message}`,
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      throw new HttpException(
        'AI服务暂时不可用',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async generateChapterContent(prompt: string): Promise<string> {
    const systemPrompt = `你是一位专业的小说家，擅长创作各种类型的小说。请根据用户提供的小说上下文，创作连贯、精彩的后续章节。保持人物性格一致，情节发展合理，语言生动优美。`;

    return this.generateContent(prompt, systemPrompt, 4000, 0.8);
  }

  async generateSummary(content: string): Promise<string> {
    const prompt = `请为以下小说章节内容生成一个简洁的摘要（150-200字），需要包含主要人物、关键事件和情节发展：\n\n${content}\n\n请用中文生成摘要：`;

    const systemPrompt = `你是一个专业的文学编辑，擅长提炼小说章节的核心内容。`;

    try {
      return await this.generateContent(prompt, systemPrompt, 500, 0.5);
    } catch (error: unknown) {
      this.logger.warn('AI生成摘要失败，使用备用方案');
      return content.slice(0, 150) + (content.length > 150 ? '...' : '');
    }
  }

  async generateTranslation(content: string): Promise<string> {
    const prompt = `请将以下中文小说内容翻译成流畅的英文，保持文学性和可读性：\n\n${content}\n\n英文翻译：`;

    const systemPrompt = `你是一位专业的文学翻译家，擅长将中文小说翻译成地道的英文。`;

    return this.generateContent(prompt, systemPrompt, 4000, 0.7);
  }

  async rewriteContent(content: string, style?: string): Promise<string> {
    let styleInstruction = '';
    if (style) {
      styleInstruction = `，并采用${style}的写作风格`;
    }

    const prompt = `请对以下小说内容进行二次创作${styleInstruction}：\n\n${content}\n\n改写后的内容：`;

    const systemPrompt = `你是一位专业的文学编辑，擅长对小说内容进行优化改写。`;

    return this.generateContent(prompt, systemPrompt, 4000, 0.75);
  }
}
