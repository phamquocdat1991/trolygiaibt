import { ModelInfo } from '../types';
import { AiProvider } from './aiClientFactory';

// =============================================================
// DANH SÁCH MODEL GEMINI API — Chuỗi ổn định Stable/GA (đã loại bỏ model deprecated/auto-route)
// =============================================================
export const GEMINI_AVAILABLE_MODELS: ModelInfo[] = [
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    badge: 'Mặc định & Khuyên dùng',
    description:
      'Model Flagship thế hệ mới nhất Stable/GA. Lập luận giải bài tập chuyên sâu, giải thích sư phạm chi tiết và chuẩn mực.',
    supportsMultimodal: true,
    supportsThinking: true,
    recommended: true,
    provider: 'gemini',
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    badge: 'Dự phòng ổn định',
    description:
      'Bản Stable/GA khác nhánh ổn định cao ở tác vụ đa bước, tối ưu hiệu năng và chi phí. Khuyên dùng cho tất cả môn học.',
    supportsMultimodal: true,
    supportsThinking: true,
    recommended: false,
    provider: 'gemini',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    badge: 'Tiết kiệm & Nhanh',
    description:
      'Model Stable/GA chi phí thấp, độ trễ thấp, phản hồi nhanh. Phù hợp câu hỏi đơn giản, trắc nghiệm và cứu hộ giờ cao điểm.',
    supportsMultimodal: true,
    supportsThinking: false,
    recommended: false,
    provider: 'gemini',
  },
];

// =============================================================
// DANH SÁCH MODEL AGENT PLATFORM API
// =============================================================
export const AGENT_PLATFORM_MODELS: ModelInfo[] = [
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash (Agent Platform)',
    badge: 'Mặc định & Khuyên dùng',
    description: 'Model mặc định Stable/GA cho Agent Platform API.',
    supportsMultimodal: true,
    supportsThinking: true,
    recommended: true,
    provider: 'agent-platform',
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    badge: 'Dự phòng ổn định',
    description: 'Model dự phòng Stable/GA ổn định cao cho tác vụ đa bước.',
    supportsMultimodal: true,
    supportsThinking: true,
    recommended: false,
    provider: 'agent-platform',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    badge: 'Tốc độ cao',
    description: 'Model chi phí thấp, phản hồi nhanh trên Agent Platform.',
    supportsMultimodal: true,
    supportsThinking: false,
    recommended: false,
    provider: 'agent-platform',
  },
];

// =============================================================
// FALLBACK CHAIN — 3 tầng Stable/GA không trùng nhánh auto-route
// [model người dùng chọn] → 3.6-flash → 3.5-flash-lite
// =============================================================
export const GEMINI_FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
];

export const AGENT_PLATFORM_FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
];

// Model mặc định Stable/GA Flagship
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
export const DEFAULT_AGENT_PLATFORM_MODEL = 'gemini-3.8-flash';
export const DEFAULT_MODEL = DEFAULT_GEMINI_MODEL;

const DEPRECATED_MODEL_PATTERN =
  /^(?:gemini-2\.0|gemini-2\.5|gemini-3\.7-flash|gemini-3\.5-flash$|gemini-3\.1-flash-lite|gemini-3\.1-pro-preview|gemini-3-flash-preview|gemini-3-pro-preview)/i;

/**
 * Chuẩn hóa model ID cũ/deprecated đã lưu trong trình duyệt về model Stable/GA mặc định.
 */
export function normalizeModelId(
  modelId: string | undefined,
  provider: AiProvider = 'gemini'
): string {
  const trimmed = (modelId || '').trim();
  if (!trimmed || DEPRECATED_MODEL_PATTERN.test(trimmed)) {
    return getDefaultModelForProvider(provider);
  }
  return trimmed;
}

export function getAvailableModels(provider: AiProvider = 'gemini'): ModelInfo[] {
  return provider === 'agent-platform' ? AGENT_PLATFORM_MODELS : GEMINI_AVAILABLE_MODELS;
}

export function getDefaultModelForProvider(provider: AiProvider = 'gemini'): string {
  return provider === 'agent-platform' ? DEFAULT_AGENT_PLATFORM_MODEL : DEFAULT_GEMINI_MODEL;
}

export function getFallbackModels(provider: AiProvider = 'gemini'): string[] {
  return provider === 'agent-platform' ? AGENT_PLATFORM_FALLBACK_MODELS : GEMINI_FALLBACK_MODELS;
}

export function getModelConfig(modelId?: string, provider: AiProvider = 'gemini'): ModelInfo {
  const normalized = normalizeModelId(modelId, provider);
  const models = getAvailableModels(provider);
  const found = models.find((m) => m.id === normalized);
  if (found) return found;

  return {
    id: normalized,
    name: normalized,
    badge: 'Tùy biến',
    description: 'Mô hình tùy chọn do người dùng chỉ định.',
    supportsMultimodal: true,
    supportsThinking: !normalized.includes('lite'),
    provider,
  };
}

/**
 * Kiểm tra model có hỗ trợ thinkingConfig không
 * Chỉ áp thinkingConfig cho model có supportsThinking = true
 */
export function modelSupportsThinking(modelId: string, provider: AiProvider = 'gemini'): boolean {
  const allModels = [...GEMINI_AVAILABLE_MODELS, ...AGENT_PLATFORM_MODELS];
  const found = allModels.find((m) => m.id === modelId);
  if (found) return found.supportsThinking ?? false;

  if (modelId.includes('flash-lite') || modelId.includes('lite')) return false;
  if (modelId.includes('gemini-3')) return true;
  return false;
}
