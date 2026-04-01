import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI, GenerativeModel, Content } from '@google/generative-ai';
import { getEnv } from '../../config/env.config';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI | null = null;
  private model: GenerativeModel | null = null;

  constructor() {
    const env = getEnv();
    if (env.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    } else {
      this.logger.warn('GEMINI_API_KEY not set — AI features disabled');
    }
  }

  private ensureModel(): GenerativeModel {
    if (!this.model) {
      throw new Error('AI service not configured. Set GEMINI_API_KEY.');
    }
    return this.model;
  }

  async generateContent(prompt: string): Promise<string> {
    const model = this.ensureModel();
    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  async chat(history: Content[], message: string): Promise<string> {
    const model = this.ensureModel();

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(message);
    return result.response.text();
  }

  async generateStructured<T>(prompt: string, schema: Record<string, unknown>): Promise<T> {
    const model = this.ensureModel();

    const jsonPrompt = `${prompt}\n\nRespond ONLY with valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`;
    const result = await model.generateContent(jsonPrompt);
    const text = result.response.text();

    // Extract JSON from response (handles markdown code blocks)
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
    return JSON.parse(jsonMatch[1]!.trim()) as T;
  }

  getModel(modelName: string): GenerativeModel {
    if (!this.genAI) {
      throw new Error('AI service not configured. Set GEMINI_API_KEY.');
    }
    return this.genAI.getGenerativeModel({ model: modelName });
  }
}
