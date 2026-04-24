import type {
  AiContentGenerationInput,
  AiContentGenerationResult,
  AiHashtagInput,
  AiHashtagResult,
  AiOptimalTimeInput,
  AiOptimalTimeResult,
} from "../types/ai";
import type { EngagementMetrics } from "../types/social-post";

/**
 * Pluggable AI service.
 *
 * Currently uses realistic stub responses.  To integrate a real provider
 * (OpenAI, Gemini, etc.), replace the function bodies below — the
 * signatures and return shapes stay the same so the rest of the
 * application is unaffected.
 */

const HASHTAG_POOLS: Record<string, string[]> = {
  facebook: [
    "#socialmedia", "#digitalmarketing", "#facebookads",
    "#marketingtips", "#brandawareness", "#engagement",
    "#contentcreator", "#businessgrowth", "#onlinemarketing",
    "#facebookmarketing",
  ],
  linkedin: [
    "#leadership", "#innovation", "#networking",
    "#careerdevelopment", "#thoughtleadership", "#B2B",
    "#professionalgrowth", "#industry", "#linkedintips",
    "#businessstrategy",
  ],
  instagram: [
    "#instagood", "#photooftheday", "#explore",
    "#reels", "#instadaily", "#viral",
    "#contentcreator", "#trending", "#aesthetic",
    "#digitalmarketing",
  ],
  twitter: [
    "#trending", "#twittermarketing", "#thread",
    "#tech", "#startup", "#growthhacking",
    "#marketing", "#branding", "#community",
    "#engagement",
  ],
};

const TONE_OPENERS: Record<string, string[]> = {
  professional: [
    "We're excited to announce",
    "Our latest insights reveal",
    "Here's what industry leaders are saying about",
    "Key takeaway from our recent analysis of",
  ],
  casual: [
    "Hey everyone! Check this out —",
    "So we just discovered something awesome about",
    "Quick update for you all regarding",
    "You won't believe what we found about",
  ],
  humorous: [
    "Plot twist:",
    "Not to brag, but",
    "PSA for anyone who still thinks",
    "Breaking news (not really, but kind of):",
  ],
  inspirational: [
    "Every great journey starts with",
    "Believe in the power of",
    "Today we're reminded that",
    "The future belongs to those who",
  ],
  educational: [
    "Did you know?",
    "Here's a quick breakdown of",
    "Let's talk about why",
    "Understanding the fundamentals of",
  ],
  promotional: [
    "🚀 Introducing",
    "For a limited time,",
    "Don't miss out on",
    "Discover how our latest offering can help with",
  ],
};

const LENGTH_RANGES: Record<string, [number, number]> = {
  short: [40, 100],
  medium: [100, 220],
  long: [220, 400],
};

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pickN = <T>(arr: T[], n: number): T[] => {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
};

const generateBody = (prompt: string, tone: string, length: string): string => {
  const opener = pick(TONE_OPENERS[tone] ?? TONE_OPENERS.professional);
  const [, max] = LENGTH_RANGES[length] ?? LENGTH_RANGES.medium;

  const baseContent = `${opener} ${prompt}. This is an AI-generated suggestion — refine it to match your brand voice and add any specific details that resonate with your audience.`;

  return baseContent.length > max
    ? baseContent.slice(0, max - 3) + "..."
    : baseContent;
};

export const aiService = {
  generateContent: async (
    input: AiContentGenerationInput,
  ): Promise<AiContentGenerationResult> => {
    const pool = HASHTAG_POOLS[input.provider] ?? HASHTAG_POOLS.facebook;
    const hashtags = pickN(pool, 5);
    const content = generateBody(input.prompt, input.tone, input.contentLength);

    const variants = [
      generateBody(input.prompt, "professional", input.contentLength),
      generateBody(input.prompt, "casual", input.contentLength),
      generateBody(input.prompt, "inspirational", input.contentLength),
    ].filter((v) => v !== content);

    return {
      content,
      hashtags,
      captionVariants: variants.slice(0, 2),
      estimatedEngagement: {
        label:
          input.contentLength === "long"
            ? "High"
            : input.contentLength === "medium"
              ? "Medium"
              : "Moderate",
        score: input.contentLength === "long" ? 82 : input.contentLength === "medium" ? 67 : 54,
      },
    };
  },

  suggestHashtags: async (
    input: AiHashtagInput,
  ): Promise<AiHashtagResult> => {
    const pool = HASHTAG_POOLS[input.provider] ?? HASHTAG_POOLS.facebook;
    const hashtags = pickN(pool, 8);

    return {
      hashtags,
      categories: [
        {
          label: "Trending",
          tags: hashtags.slice(0, 3),
        },
        {
          label: "Niche",
          tags: hashtags.slice(3, 6),
        },
        {
          label: "Brand",
          tags: hashtags.slice(6),
        },
      ],
    };
  },

  suggestOptimalTime: async (
    input: AiOptimalTimeInput,
  ): Promise<AiOptimalTimeResult> => {
    const dayWindows = [
      { day: "Monday", time: "09:00", score: 78, label: "Morning peak" },
      { day: "Tuesday", time: "12:30", score: 85, label: "Lunch-hour surge" },
      { day: "Wednesday", time: "18:00", score: 72, label: "Evening scroll" },
      { day: "Thursday", time: "10:00", score: 88, label: "Mid-morning sweet spot" },
      { day: "Friday", time: "14:00", score: 70, label: "Afternoon wind-down" },
      { day: "Saturday", time: "11:00", score: 65, label: "Weekend browse" },
      { day: "Sunday", time: "20:00", score: 60, label: "Sunday evening" },
    ];

    const windows = dayWindows.sort((a, b) => b.score - a.score);
    const best = windows[0];

    return {
      windows,
      bestWindow: {
        day: best.day,
        time: best.time,
      },
    };
  },

  analyzeEngagement: async (
    metrics: EngagementMetrics,
  ): Promise<{ summary: string; suggestions: string[] }> => {
    const total =
      metrics.likes + metrics.shares + metrics.comments + metrics.clicks;
    const rate =
      metrics.impressions > 0
        ? ((total / metrics.impressions) * 100).toFixed(1)
        : "0";

    const suggestions: string[] = [];

    if (metrics.shares < metrics.likes * 0.1) {
      suggestions.push("Add a clear call-to-action to encourage shares.");
    }

    if (metrics.comments < 5) {
      suggestions.push("Ask a question in your post to drive comments.");
    }

    if (metrics.clicks < metrics.impressions * 0.02) {
      suggestions.push("Consider adding a more compelling link preview image.");
    }

    if (suggestions.length === 0) {
      suggestions.push("Great engagement! Keep this content style going.");
    }

    return {
      summary: `Engagement rate: ${rate}% across ${metrics.impressions.toLocaleString()} impressions. ${total.toLocaleString()} total interactions.`,
      suggestions,
    };
  },
};
