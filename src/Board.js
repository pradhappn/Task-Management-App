import React from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import Column from './Column';
import './Board.css';

const Board = ({ data, onDragEnd }) => {
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="board">
        {data.columnOrder.map(columnId => {
          const column = data.tasks[columnId];
          const tasks = column.tasks;
          return <Column key={column.id} column={column} tasks={tasks} />;
        })}
      </div>
    </DragDropContext>
  );
};

export default Board;