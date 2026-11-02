// Injector facade / orchestrator
//
// 对外继续保留历史 import 路径和扁平返回结构；内部按职责拆成三个注入器：
//   - Memory Injector：记忆、人物、画像、策略和自我历史
//   - Tool Injector：工具选择、ActionLog 和上一轮工具结果
//   - Information Injector：约束、预取数据和 UI/运行环境信息

import { extractKeywords } from './keywords.js'
import { parseMessageInput } from './injector/message-input.js'
import { runMemoryInjector } from '../injectors/memory-injector.js'
import { runToolInjector } from '../injectors/tool-injector.js'
import { runInformationInjector } from '../injectors/information-injector.js'
import { measurePerformance } from '../runtime/performance-trace.js'

// —— 对外门面：保持 injector.js 作为统一入口，原有 import 路径不变 ——
export { extractKeywords }
export { selectContextMemories } from './injector-retrieval.js'
export { searchAdditionalMemories } from './injector-retrieval.js'
export {
  formatTemporalRecall,
  formatMemoriesForPrompt,
  formatPrefetchedItems,
  formatSceneManifest,
  formatAIVideoPanel,
  formatTaskKnowledge,
} from './injector-format.js'
export { formatActivePoliciesForPrompt } from './active-policies.js'
export { runMemoryInjector } from '../injectors/memory-injector.js'
export { runToolInjector, finalizeToolInjection } from '../injectors/tool-injector.js'
export {
  runInformationInjector,
  runRuntimeInformationInjector,
  commitInformationConsumption,
  buildSupplementalInformationContext,
  registerInformationProvider,
  listInformationProviders,
} from '../injectors/information-injector.js'

const L2_CONTEXT_HOURS = 24 * 7
const SELF_EVOLUTION_CONTEXT_RE = /self[-\s]?evol|evolv|self[-\s]?improv|improve yourself|learn(?:ed|ing)?\s+(?:from|that|this)|lesson|policy|procedure|constraint|failure|feedback|\u81ea\u8fdb\u5316|\u8fdb\u5316|\u81ea\u5b66\u4e60|\u5b66\u5230\u4e86|\u6539\u8fdb|\u6559\u8bad|\u7ecf\u9a8c|\u89c4\u5219|\u7b56\u7565|\u53cd\u601d/i
const API_KEY_RE = /\b(?:sk|ak|rk|pk|ark)-[A-Za-z0-9_\-.]{12,180}\b/i
const API_DOCS_RE = /https?:\/\/|api|docs?|platform|capability|endpoint|base[-_\s]?url|model|auth|\u6587\u6863|\u63a5\u53e3|\u914d\u7f6e|\u80fd\u529b/i
const API_CONFIG_CONFIRM_RE = /^(?:yes|yep|ok|okay|sure|do it|go ahead|\u662f|\u662f\u7684|\u53ef\u4ee5|\u597d|\u597d\u7684|\u5bf9|\u884c|\u914d\u7f6e|\u914d\u4e0a|\u8bbe\u7f6e|\u8bbe\u6210)$/i

function shouldInjectSelfEvolutionContext(messageBody = '', isTick = false) {
  if (isTick) return true
  return SELF_EVOLUTION_CONTEXT_RE.test(String(messageBody || ''))
}

function hasRecentApiCapabilitySetupNeed(actionLog = []) {
  if (!Array.isArray(actionLog)) return false
  return actionLog.some(entry => {
    const tool = String(entry?.tool || '')
    if (tool !== 'analyze_image' && tool !== 'manage_api_capability') return false
    const text = `${entry?.status || ''} ${entry?.error || ''} ${entry?.result_preview || ''} ${entry?.args_json || ''}`
    return /not_configured|slot_not_found|credential_not_configured|api_key required|configure|capability/i.test(text)
  })
}

export function mergeInjectorResults({ memory = {}, tool = {}, information = {} } = {}) {
  return {
    categories: { memory, tool, information },
    memories: memory.memories || [],
    activePolicies: memory.activePolicies || [],
    recallMemories: memory.recallMemories || [],
    conversationWindow: memory.conversationWindow || [],
    personMemory: memory.personMemory || null,
    userProfile: memory.userProfile || null,
    taskKnowledge: memory.taskKnowledge || [],
    temporalRecall: memory.temporalRecall || null,
    selfPerception: memory.selfPerception || null,
    selfSnapshot: memory.selfSnapshot || null,
    selfEvolution: memory.selfEvolution || '',
    tools: tool.tools || [],
    lastToolResult: tool.lastToolResult || null,
    actionLog: tool.actionLog || [],
    toolCallLimit: Number.isInteger(tool.toolCallLimit) ? tool.toolCallLimit : 0,
    constraints: information.constraints || [],
    prefetchedItems: information.prefetchedItems || [],
    uiSignalSummary: information.uiSignalSummary || '',
    uiSignalIds: information.uiSignalIds || [],
    informationContextText: information.informationContextText || '',
    informationProviderIds: information.informationProviderIds || [],
    scheduledSubscriptionIds: information.scheduledSubscriptionIds || [],
    directions: [
      ...(memory.directions || []),
      ...(tool.directions || []),
      ...(information.directions || []),
    ],
    // 历史字段，保留兼容。
    thought: null,
  }
}

export async function runInjector({ message, state, hint = '', currentChannel = '', fastUserPath = false }) {
  const parsed = parseMessageInput(String(message || ''))

  // 工具连续性会参与策略记忆与自我快照计算，所以工具注入器先产出 actionLog；
  // 之后记忆注入和轻量信息注入可以并行。
  const tool = await measurePerformance('injector.tools', () => runToolInjector({
    messageBody: parsed.messageBody,
    isTickMessage: parsed.isTick,
    senderId: parsed.senderId,
    state,
    currentChannel,
  }))
  const [memory, information] = await Promise.all([
    measurePerformance('injector.memory', () => runMemoryInjector({
      messageBody: parsed.messageBody,
      isTickMessage: parsed.isTick,
      senderId: parsed.senderId,
      state,
      hint,
      actionLog: tool.actionLog,
      fastUserPath,
    })),
    measurePerformance('injector.information', () => runInformationInjector({
      message: parsed.messageBody,
      userId: parsed.senderId || undefined,
      isTick: parsed.isTick,
    })),
  ])

  return mergeInjectorResults({ memory, tool, information })
}
