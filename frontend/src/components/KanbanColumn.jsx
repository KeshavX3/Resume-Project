import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { KanbanCard } from './KanbanCard';
import { Plus } from 'lucide-react';

const columnTheme = {
  Todo: {
    title: 'Todo',
    badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    border: 'border-slate-800',
    topBar: 'from-slate-500 to-slate-600',
  },
  'In Progress': {
    title: 'In Progress',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    border: 'border-blue-500/20',
    topBar: 'from-blue-500 to-indigo-600',
  },
  Review: {
    title: 'In Review',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/20',
    topBar: 'from-amber-500 to-orange-600',
  },
  Completed: {
    title: 'Completed',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/20',
    topBar: 'from-emerald-500 to-teal-600',
  },
};

export const KanbanColumn = ({ columnId, tasks, onEditTask, onAddTask }) => {
  const theme = columnTheme[columnId] || columnTheme.Todo;

  return (
    <div className="flex flex-col w-80 shrink-0 glass-panel rounded-2xl border border-slate-800/80 overflow-hidden max-h-[calc(100vh-140px)]">
      {/* Top Indicator Accent Bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${theme.topBar}`} />

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/60 bg-slate-950/40">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-semibold text-white tracking-wide">
            {theme.title}
          </h3>
          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${theme.badge}`}>
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onAddTask(columnId)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Add task to column"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Droppable Task Container */}
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 overflow-y-auto min-h-[150px] transition-colors ${
              snapshot.isDraggingOver ? 'bg-indigo-950/20' : ''
            }`}
          >
            {tasks.map((task, index) => (
              <KanbanCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEditTask}
              />
            ))}
            {provided.placeholder}

            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="h-32 border-2 border-dashed border-slate-800/80 rounded-xl flex items-center justify-center text-xs text-slate-600 font-medium">
                No tasks in {columnId}
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};
