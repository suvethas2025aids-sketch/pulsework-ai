import { Bot, ChevronDown, ChevronUp, Loader2, Sparkles, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { apiSummarizeTask } from '@/lib/api'

/**
 * AISummarizer — inline "Summarize" button + result panel for a TaskCard.
 *
 * Props:
 *   task – the task object (title, description, priority, status, assignee, dueDate, tags)
 */
export default function AISummarizer({ task }) {
  const [state,   setState]   = useState('idle')    // 'idle' | 'loading' | 'done' | 'error'
  const [summary, setSummary] = useState('')
  const [errorMsg, setError]  = useState('')
  const [expanded, setExpanded] = useState(true)

  async function handleSummarize(e) {
    e.stopPropagation()
    if (state === 'loading') return

    setState('loading')
    setSummary('')
    setError('')
    setExpanded(true)

    try {
      const text = await apiSummarizeTask({
        title:       task.title,
        description: task.description,
        priority:    task.priority,
        status:      task.status,
        assignee:    task.assignee,
        dueDate:     task.dueDate,
        tags:        Array.isArray(task.tags) ? task.tags : [],
      })
      setSummary(text)
      setState('done')
    } catch (err) {
      setError(err.message ?? 'AI summarization failed.')
      setState('error')
    }
  }

  return (
    <div className="flex flex-col gap-1.5 pt-1">
      {/* Trigger button */}
      <button
        type="button"
        onClick={handleSummarize}
        disabled={state === 'loading'}
        className="flex items-center gap-1.5 self-start text-xs font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Generate an AI summary for this task"
      >
        {state === 'loading'
          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
          : <Sparkles className="w-3.5 h-3.5" />}
        {state === 'loading' ? 'Summarizing…' : state === 'done' ? 'Re-summarize' : 'AI Summary'}
      </button>

      {/* Result panel */}
      {(state === 'done' || state === 'error') && (
        <div className={`rounded-lg border text-xs p-2.5 ${
          state === 'error'
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-indigo-50 border-indigo-100 text-gray-700'
        }`}>
          {/* Panel header */}
          <div className="flex items-center justify-between mb-1 gap-2">
            <span className="flex items-center gap-1 font-medium text-indigo-700">
              {state === 'error'
                ? <TriangleAlert className="w-3 h-3 text-red-500" />
                : <Bot className="w-3 h-3" />}
              {state === 'error' ? 'Error' : 'AI Summary'}
            </span>
            <button
              type="button"
              onClick={() => setExpanded((x) => !x)}
              className="text-gray-400 hover:text-gray-600"
              aria-label={expanded ? 'Collapse' : 'Expand'}
            >
              {expanded
                ? <ChevronUp   className="w-3 h-3" />
                : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Body */}
          {expanded && (
            <p className="leading-relaxed">
              {state === 'error' ? errorMsg : summary}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
