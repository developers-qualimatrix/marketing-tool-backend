import type { SocialProvider } from "./social-account";

export const AI_TONES = [
  "professional",
  "casual",
  "humorous",
  "inspirational",
  "educational",
  "promotional",
] as const;

export type AiTone = (typeof AI_TONES)[number];

export const AI_CONTENT_LENGTHS = ["short", "medium", "long"] as const;

export type AiContentLength = (typeof AI_CONTENT_LENGTHS)[number];

export interface AiContentGenerationInput {
  prompt: string;
  provider: SocialProvider;
  tone: AiTone;
  contentLength: AiContentLength;
}

export interface AiContentGenerationResult {
  content: string;
  hashtags: string[];
  captionVariants: string[];
  estimatedEngagement: {
    label: string;
    score: number;
  };
}

export interface AiHashtagInput {
  content: string;
  provider: SocialProvider;
}

export interface AiHashtagResult {
  hashtags: string[];
  categories: Array<{
    label: string;
    tags: string[];
  }>;
}

export interface AiOptimalTimeInput {
  provider: SocialProvider;
  timezone: string;
}

export interface AiOptimalTimeResult {
  windows: Array<{
    day: string;
    time: string;
    score: number;
    label: string;
  }>;
  bestWindow: {
    day: string;
    time: string;
  };
}
