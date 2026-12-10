import axios from 'axios'

const DEFAULT_API_BASE = import.meta.env.DEV
  ? 'http://localhost:4000/api'
  : 'https://pulsework-ai-1-zokq.onrender.com/api'

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim()
const hasProductionLoopbackApi = import.meta.env.PROD
  && /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i.test(configuredApiBase || '')

export const API_BASE_URL = (
  hasProductionLoopbackApi ? DEFAULT_API_BASE : configuredApiBase || DEFAULT_API_BASE
).replace(/\/+$/, '')

/**
 * Shared axios instance.
 * withCredentials: true  → sends the HttpOnly JWT cookie on every request.
 * No Bearer token is used; authentication is entirely cookie-based.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

// Normalize errors into plain Error objects with a readable message.
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (axios.isAxiosError(err)) {
      const status  = err.response?.status ?? 0
      const payload = err.response?.data?.error
      const message =
        status === 401 ? 'Session expired — please sign in again.'
        : status === 403 ? 'You do not have permission to perform this action.'
        : status === 429 ? (payload?.message ?? 'Too many requests — please wait and try again.')
        : status >= 500 && payload?.code === 'AUTH_CONFIG_ERROR'
          ? 'Server authentication is not configured. Please contact the administrator.'
        : status >= 500 ? 'A server error occurred. Please try again later.'
        : (payload?.message ?? err.message)
      return Promise.reject(new Error(message))
    }
    return Promise.reject(err)
  },
)

export default apiClient

// ── Auth helpers ────────────────────────────────────────────────────────────

export async function apiRegister({ name, email, password, title, workspaceName }) {
  const { data } = await apiClient.post('/auth/register', {
    name, email, password, title, workspaceName,
  })
  return data.data.user
}

export async function apiLogin({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password })
  return data.data.user
}

export async function apiLogout() {
  await apiClient.post('/auth/logout')
}

export async function apiGetMe() {
  const { data } = await apiClient.get('/auth/me')
  return data.data.user
}

export async function apiUpdateMe(updates) {
  const { data } = await apiClient.patch('/auth/me', updates)
  return data.data.user
}

// ── AI helpers ──────────────────────────────────────────────────────────────

/**
 * Summarize a task via the backend AI proxy.
 * @param {{ title, description, priority?, status?, assignee?, dueDate?, tags? }} taskData
 * @returns {Promise<string>} The plain-text summary
 */
export async function apiSummarizeTask(taskData) {
  const { data } = await apiClient.post('/ai/summarize', taskData)
  return data.data.summary
}

/**
 * Send a chat message to the AI assistant.
 * @param {Array<{ role: 'user'|'assistant', content: string }>} messages  Full conversation history
 * @returns {Promise<{ role: 'assistant', content: string }>} The assistant reply message
 */
export async function apiChat(messages) {
  const { data } = await apiClient.post('/ai/chat', { messages })
  return data.data.message
}
