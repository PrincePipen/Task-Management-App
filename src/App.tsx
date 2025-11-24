import React from 'react';
import { KanbanProvider } from './context/KanbanContext';
import { KanbanBoard } from './components/KanbanBoard';
import { LayoutGrid } from 'lucide-react';

export default function App() {
  return (
    <KanbanProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <LayoutGrid className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Task Board</h1>
                <p className="text-sm text-gray-500">Organize your tasks efficiently</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <KanbanBoard />
        </main>
      </div>
    </KanbanProvider>
  );
}
