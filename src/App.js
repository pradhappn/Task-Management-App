import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Board from './Board';
import AddTaskForm from './AddTaskForm';
import './App.css';

const socket = io('http://localhost:4000');

function App() {
  const [data, setData] = useState(null);

  useEffect(() => {
    // Listen for initial data
    socket.on('initial_data', (initialData) => {
      setData(initialData);
    });

    // Listen for data updates
    socket.on('update_data', (updatedData) => {
      setData(updatedData);
    });

    // Clean up the socket connection when the component unmounts
    return () => {
      socket.off('initial_data');
      socket.off('update_data');
    };
  }, []);

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }
    
    // Optimistically update UI
    const startColumn = data.tasks[source.droppableId];
    const endColumn = data.tasks[destination.droppableId];

    const newStartTasks = Array.from(startColumn.tasks);
    const [removed] = newStartTasks.splice(source.index, 1);
    
    if (startColumn === endColumn) {
        newStartTasks.splice(destination.index, 0, removed);
    } else {
        const newEndTasks = Array.from(endColumn.tasks);
        newEndTasks.splice(destination.index, 0, removed);
        setData(prevData => ({
            ...prevData,
            tasks: {
                ...prevData.tasks,
                [endColumn.id]: {
                    ...endColumn,
                    tasks: newEndTasks,
                }
            }
        }));
    }

    setData(prevData => ({
        ...prevData,
        tasks: {
            ...prevData.tasks,
            [startColumn.id]: {
                ...startColumn,
                tasks: newStartTasks,
            }
        }
    }));


    // Emit the move event to the server
    socket.emit('move_task', {
      source,
      destination,
      draggableId,
    });
  };

  const handleAddTask = (content) => {
    // Assume the first column is where new tasks are added
    const columnId = data.columnOrder[0];
    socket.emit('add_task', { columnId, content });
  };

  if (!data) {
    return <div>Loading...</div>;
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Task Management App</h1>
      </header>
      <AddTaskForm onAddTask={handleAddTask} />
      <Board data={data} onDragEnd={handleDragEnd} />
    </div>
  );
}

export default App;