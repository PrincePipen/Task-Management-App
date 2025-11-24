import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BoardState, Task, Column } from '../types/kanban';

interface KanbanContextType {
  boardState: BoardState;
  addTask: (columnId: string, title: string, description: string) => void;
  updateTask: (taskId: string, title: string, description: string) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, newColumnId: string, newIndex: number) => void;
  addColumn: (title: string) => void;
  updateColumn: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (startIndex: number, endIndex: number) => void;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

const initialBoardState: BoardState = {
  tasks: {
    'task-1': {
      id: 'task-1',
      title: 'Research design trends',
      description: 'Look into modern UI/UX patterns for task management',
      columnId: 'column-1',
      createdAt: new Date().toISOString(),
    },
    'task-2': {
      id: 'task-2',
      title: 'Setup project repository',
      description: 'Initialize Git repo and configure project structure',
      columnId: 'column-1',
      createdAt: new Date().toISOString(),
    },
    'task-3': {
      id: 'task-3',
      title: 'Design database schema',
      description: 'Create ERD for the application',
      columnId: 'column-2',
      createdAt: new Date().toISOString(),
    },
    'task-4': {
      id: 'task-4',
      title: 'Deploy to production',
      description: 'Configure hosting and deployment pipeline',
      columnId: 'column-3',
      createdAt: new Date().toISOString(),
    },
  },
  columns: {
    'column-1': {
      id: 'column-1',
      title: 'To Do',
      taskIds: ['task-1', 'task-2'],
    },
    'column-2': {
      id: 'column-2',
      title: 'In Progress',
      taskIds: ['task-3'],
    },
    'column-3': {
      id: 'column-3',
      title: 'Done',
      taskIds: ['task-4'],
    },
  },
  columnOrder: ['column-1', 'column-2', 'column-3'],
};

export function KanbanProvider({ children }: { children: ReactNode }) {
  const [boardState, setBoardState] = useState<BoardState>(() => {
    const saved = localStorage.getItem('kanban-board');
    return saved ? JSON.parse(saved) : initialBoardState;
  });

  useEffect(() => {
    localStorage.setItem('kanban-board', JSON.stringify(boardState));
  }, [boardState]);

  const addTask = (columnId: string, title: string, description: string) => {
    const newTaskId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newTaskId,
      title,
      description,
      columnId,
      createdAt: new Date().toISOString(),
    };

    setBoardState((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [newTaskId]: newTask,
      },
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          taskIds: [...prev.columns[columnId].taskIds, newTaskId],
        },
      },
    }));
  };

  const updateTask = (taskId: string, title: string, description: string) => {
    setBoardState((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [taskId]: {
          ...prev.tasks[taskId],
          title,
          description,
        },
      },
    }));
  };

  const deleteTask = (taskId: string) => {
    setBoardState((prev) => {
      const task = prev.tasks[taskId];
      const column = prev.columns[task.columnId];
      const newTaskIds = column.taskIds.filter((id) => id !== taskId);

      const { [taskId]: deletedTask, ...remainingTasks } = prev.tasks;

      return {
        ...prev,
        tasks: remainingTasks,
        columns: {
          ...prev.columns,
          [task.columnId]: {
            ...column,
            taskIds: newTaskIds,
          },
        },
      };
    });
  };

  const moveTask = (taskId: string, newColumnId: string, newIndex: number) => {
    setBoardState((prev) => {
      const task = prev.tasks[taskId];
      const sourceColumn = prev.columns[task.columnId];
      const destColumn = prev.columns[newColumnId];

      // Remove from source column
      const newSourceTaskIds = sourceColumn.taskIds.filter((id) => id !== taskId);

      // Add to destination column
      const newDestTaskIds = [...destColumn.taskIds];
      newDestTaskIds.splice(newIndex, 0, taskId);

      return {
        ...prev,
        tasks: {
          ...prev.tasks,
          [taskId]: {
            ...task,
            columnId: newColumnId,
          },
        },
        columns: {
          ...prev.columns,
          [sourceColumn.id]: {
            ...sourceColumn,
            taskIds: newSourceTaskIds,
          },
          [destColumn.id]: {
            ...destColumn,
            taskIds: newDestTaskIds,
          },
        },
      };
    });
  };

  const addColumn = (title: string) => {
    const newColumnId = `column-${Date.now()}`;
    const newColumn: Column = {
      id: newColumnId,
      title,
      taskIds: [],
    };

    setBoardState((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [newColumnId]: newColumn,
      },
      columnOrder: [...prev.columnOrder, newColumnId],
    }));
  };

  const updateColumn = (columnId: string, title: string) => {
    setBoardState((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          title,
        },
      },
    }));
  };

  const deleteColumn = (columnId: string) => {
    setBoardState((prev) => {
      const column = prev.columns[columnId];
      const newTasks = { ...prev.tasks };
      
      // Delete all tasks in this column
      column.taskIds.forEach((taskId) => {
        delete newTasks[taskId];
      });

      const { [columnId]: deletedColumn, ...remainingColumns } = prev.columns;
      const newColumnOrder = prev.columnOrder.filter((id) => id !== columnId);

      return {
        ...prev,
        tasks: newTasks,
        columns: remainingColumns,
        columnOrder: newColumnOrder,
      };
    });
  };

  const reorderColumns = (startIndex: number, endIndex: number) => {
    setBoardState((prev) => {
      const newColumnOrder = [...prev.columnOrder];
      const [removed] = newColumnOrder.splice(startIndex, 1);
      newColumnOrder.splice(endIndex, 0, removed);

      return {
        ...prev,
        columnOrder: newColumnOrder,
      };
    });
  };

  return (
    <KanbanContext.Provider
      value={{
        boardState,
        addTask,
        updateTask,
        deleteTask,
        moveTask,
        addColumn,
        updateColumn,
        deleteColumn,
        reorderColumns,
      }}
    >
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
}
