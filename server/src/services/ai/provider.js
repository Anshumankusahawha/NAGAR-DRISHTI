import env, { isRealAiConfigured } from '../../config/env.js';
import {
  mockAnalyzeComplaint,
  mockVerifyResolution,
} from './mockAiProvider.js';
import {
  geminiAnalyzeComplaint,
  geminiVerifyResolution,
  geminiChat,
} from './geminiProvider.js';

export function getAiProviderStatus() {
  const realConfigured = isRealAiConfigured();
  return {
    provider: realConfigured ? env.aiProvider : 'mock',
    model: realConfigured ? env.aiModel : 'deterministic-civic-triage-v1',
    isDemoAi: !realConfigured,
  };
}

export async function analyzeWithProvider(input) {
  if (isRealAiConfigured() && env.aiProvider === 'gemini') {
    try {
      return await geminiAnalyzeComplaint(input);
    } catch (err) {
      console.warn('Gemini complaint analysis failed, falling back to deterministic demo AI:', err.message);
      const fallback = mockAnalyzeComplaint(input);
      return {
        ...fallback,
        provider: 'mock-fallback',
        isDemo: true,
        fallbackReason: err.message,
      };
    }
  }
  return mockAnalyzeComplaint(input);
}

export async function verifyResolutionWithProvider(input) {
  if (isRealAiConfigured() && env.aiProvider === 'gemini') {
    try {
      return await geminiVerifyResolution(input);
    } catch (err) {
      console.warn('Gemini verification failed, falling back to deterministic demo AI:', err.message);
      const fallback = mockVerifyResolution(input);
      return {
        ...fallback,
        provider: 'mock-fallback',
        isDemo: true,
        fallbackReason: err.message,
      };
    }
  }
  return mockVerifyResolution(input);
}

export async function chatWithProvider({ message, contextSummary, fallbackReply }) {
  if (isRealAiConfigured() && env.aiProvider === 'gemini') {
    try {
      return await geminiChat({ message, contextSummary });
    } catch (err) {
      console.warn('Gemini chat failed, using grounded rule-based assistant:', err.message);
      return {
        reply: fallbackReply,
        provider: 'mock-fallback',
        isDemo: true,
      };
    }
  }
  return {
    reply: fallbackReply,
    provider: 'mock',
    isDemo: true,
  };
}
