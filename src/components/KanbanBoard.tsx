import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { useKanban } from '../context/KanbanContext';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
import { ColumnModal } from './ColumnModal';
import { Task } from '../types/kanban';

export function KanbanBoard() {
  const { boardState, moveTask, reorderColumns } = useKanban();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = boardState.tasks[active.id as string];
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = boardState.tasks[activeId];
    if (!activeTask) return;

    const overTask = boardState.tasks[overId];
    const overColumn = boardState.columns[overId];

    if (overTask) {
      // Dragging over a task
      if (activeTask.columnId !== overTask.columnId) {
        const overColumnTasks = boardState.columns[overTask.columnId].taskIds;
        const overIndex = overColumnTasks.indexOf(overId);
        moveTask(activeId, overTask.columnId, overIndex);
      }
    } else if (overColumn) {
      // Dragging over a column
      if (activeTask.columnId !== overId) {
        moveTask(activeId, overId, overColumn.taskIds.length);
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = boardState.tasks[activeId];
    const overTask = boardState.tasks[overId];

    if (activeTask && overTask) {
      // Reordering within the same column
      if (activeTask.columnId === overTask.columnId) {
        const column = boardState.columns[activeTask.columnId];
        const oldIndex = column.taskIds.indexOf(activeId);
        const newIndex = column.taskIds.indexOf(overId);

        if (oldIndex !== newIndex) {
          moveTask(activeId, activeTask.columnId, newIndex);
        }
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-4">
        <SortableContext
          items={boardState.columnOrder}
          strategy={horizontalListSortingStrategy}
        >
          {boardState.columnOrder.map((columnId) => {
            const column = boardState.columns[columnId];
            const tasks = column.taskIds.map((taskId) => boardState.tasks[taskId]);
            return <Column key={column.id} column={column} tasks={tasks} />;
          })}
        </SortableContext>

        <button
          onClick={() => setIsAddColumnModalOpen(true)}
          className="bg-gray-50 rounded-lg p-4 w-80 flex-shrink-0 border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600"
        >
          <Plus className="w-5 h-5" />
          Add Column
        </button>
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} /> : null}
      </DragOverlay>

      <ColumnModal
        isOpen={isAddColumnModalOpen}
        onClose={() => setIsAddColumnModalOpen(false)}
      />
    </DndContext>
  );
}
