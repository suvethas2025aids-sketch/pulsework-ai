import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button }   from '@/components/ui/Button'
import { Input }    from '@/components/ui/Input'
import { Select }   from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import FileUpload   from '@/components/FileUpload'
import { taskSchema } from '@/schemas/taskSchema'

export default function TaskCreationForm({ onSubmit, onCancel }) {
  // attachment is managed outside RHF because it is set asynchronously
  // by the FileUpload component after the Cloudinary upload completes.
  const [attachment, setAttachment] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(taskSchema) })

  function handleCreate(data) {
    onSubmit({ ...data, attachment: attachment ?? null })
  }

  return (
    <form onSubmit={handleSubmit(handleCreate)} className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-semibold text-gray-800">Create New Task</h2>
        <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Title */}
      <Input
        label="Title"
        placeholder="e.g. Implement OAuth2 login"
        error={errors.title?.message}
        {...register('title')}
      />

      {/* Description */}
      <Textarea
        label="Description"
        placeholder="Describe the task in detail…"
        rows={3}
        error={errors.description?.message}
        {...register('description')}
      />

      {/* Priority + Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Priority" error={errors.priority?.message} {...register('priority')}>
          <option value="">Select priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </Select>

        <Select label="Status" error={errors.status?.message} {...register('status')}>
          <option value="">Select status</option>
          <option value="backlog">Backlog</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </Select>
      </div>

      {/* Assignee + Due Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Assignee"
          placeholder="e.g. Alex Morgan"
          error={errors.assignee?.message}
          {...register('assignee')}
        />
        <Input
          label="Due Date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
      </div>

      {/* Tags */}
      <Input
        label="Tags (comma-separated)"
        placeholder="e.g. Frontend, Security, API"
        error={errors.tags?.message}
        {...register('tags')}
      />

      {/* Attachment — uploads to Cloudinary, stores HTTPS URL */}
      <FileUpload value={attachment} onChange={setAttachment} />

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-2 border-t border-gray-100">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create Task'}
        </Button>
      </div>
    </form>
  )
}
