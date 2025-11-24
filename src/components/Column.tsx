import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Column as ColumnType, Task } from '../types/kanban';
import { TaskCard } from './TaskCard';
import { Plus, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { TaskModal } from './TaskModal';
import { ColumnModal } from './ColumnModal';
import { useKanban } from '../context/KanbanContext';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
}

export function Column({ column, tasks }: ColumnProps) {
  const { deleteColumn } = useKanban();
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isEditColumnModalOpen, setIsEditColumnModalOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  return (
    <>
      <div className="bg-gray-50 rounded-lg p-4 w-80 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2>{column.title}</h2>
            <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded-full text-xs">
              {tasks.length}
            </span>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                <button
                  onClick={() => {
                    setIsEditColumnModalOpen(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this column and all its tasks?')) {
                      deleteColumn(column.id);
                    }
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => setIsAddTaskModalOpen(true)}
          className="w-full mb-3 px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>

        <div
          ref={setNodeRef}
          className="min-h-[200px]"
        >
          <SortableContext
            items={tasks.map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </SortableContext>
        </div>
      </div>

      <TaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        columnId={column.id}
      />

      <ColumnModal
        isOpen={isEditColumnModalOpen}
        onClose={() => setIsEditColumnModalOpen(false)}
        column={column}
      />
    </>
  );
}
