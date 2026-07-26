import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Calendar, User, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';

export const KanbanCard = ({ task, index, onEdit, onDelete }) => {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'Completed';

  return (
    <Draggable draggableId={task.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onEdit(task)}
          className={`p-4 rounded-xl glass-panel border transition-all cursor-grab active:cursor-grabbing group mb-3 ${
            snapshot.isDragging
              ? 'border-indigo-500 shadow-2xl shadow-indigo-500/20 scale-[1.02] bg-slate-900/90'
              : 'border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          {/* Project Tag */}
          {task.project_name && (
            <div className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider mb-2">
              {task.project_name}
            </div>
          )}

          {/* Title */}
          <h4 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors leading-snug">
            {task.title}
          </h4>

          {/* Description Snippet */}
          {task.description && (
            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Meta Info */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/60">
            <PriorityBadge priority={task.priority} />

            <div className="flex items-center gap-2">
              {/* Due Date */}
              {task.due_date && (
                <div
                  className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${
                    isOverdue
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'text-slate-400 bg-slate-900 border border-slate-800'
                  }`}
                  title={isOverdue ? 'Overdue' : 'Due date'}
                >
                  <Calendar className="w-3 h-3" />
                  {new Date(task.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </div>
              )}

              {/* Assignee Avatar */}
              {task.assignee ? (
                <img
                  src={task.assignee.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${task.assignee.full_name}`}
                  alt={task.assignee.full_name}
                  title={`Assigned to ${task.assignee.full_name}`}
                  className="w-6 h-6 rounded-full border border-slate-700 object-cover"
                />
              ) : (
                <div
                  title="Unassigned"
                  className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500"
                >
                  <User className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};
