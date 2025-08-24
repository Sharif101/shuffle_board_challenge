import React, { useState } from "react";

const pastelColors = [
  "#fde2e4",
  "#e2ece9",
  "#e0f7fa",
  "#fff3e0",
  "#f3e5f5",
  "#e8f5e9",
  "#e1f5fe",
  "#fbe9e7",
];

const initialData = {
  left: [1, 2, 3, 4].map((num) => ({
    id: `L${num}`,
    text: `${num}`,
    color: pastelColors[num % pastelColors.length],
  })),
  right: [5, 6, 7, 8].map((num) => ({
    id: `R${num}`,
    text: `${num}`,
    color: pastelColors[(num + 3) % pastelColors.length],
  })),
};

export default function Shuffle() {
  const [columns, setColumns] = useState(initialData);
  const [draggedCard, setDraggedCard] = useState(null);
  const [draggedCardRect, setDraggedCardRect] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [hoveredCardIndex, setHoveredCardIndex] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleDragStart = (card, fromColumn, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setDraggedCardRect(rect);
    setDraggedCard({ card, fromColumn });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setDragImage(new Image(), 0, 0);
    document.body.style.cursor = "grabbing";
  };

  const handleDragOver = (toColumn, e, cardIndex = null) => {
    e.preventDefault();
    if (!draggedCard) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setDropTarget({
      column: toColumn,
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
    setHoveredCardIndex(cardIndex);
  };

  const handleDrop = (toColumn, e) => {
    if (!draggedCard) {
      resetDrag();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;

    setColumns((prev) => {
      const newFrom = [...prev[draggedCard.fromColumn]].filter(
        (c) => c.id !== draggedCard.card.id
      );
      const newTo = [...prev[toColumn]];

      let insertIndex = Math.floor((y / rect.height) * newTo.length);
      insertIndex = Math.max(0, Math.min(insertIndex, newTo.length));

      newTo.splice(insertIndex, 0, draggedCard.card);

      return {
        ...prev,
        [draggedCard.fromColumn]: newFrom,
        [toColumn]: newTo,
      };
    });

    resetDrag();
  };

  const resetDrag = () => {
    setDraggedCard(null);
    setDraggedCardRect(null);
    setDropTarget(null);
    setHoveredCardIndex(null);
    document.body.style.cursor = "default";
  };

  const getClipPath = () => {
    if (!draggedCardRect) return "";

    const circleX = mousePos.x;
    const circleY = mousePos.y;
    const circleRadius = 120;

    const { left, top, width, height } = draggedCardRect;

    return `
      polygon(
        0 0,
        100% 0,
        100% 100%,
        0 100%,
        0 0
      )
      , circle(${circleRadius}px at ${circleX}px ${circleY}px)
      , polygon(
          ${left}px ${top}px,
          ${left + width}px ${top}px,
          ${left + width}px ${top + height}px,
          ${left}px ${top + height}px
      )
    `;
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 relative"
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
    >
      {draggedCard && draggedCardRect && (
        <div
          className="fixed inset-0 z-40 pointer-events-none"
          style={{
            backgroundColor: "rgba(0,0,0,0.6)",
            clipPath: getClipPath(),
            WebkitClipPath: getClipPath(),
            transition: "clip-path 0.1s ease-out",
          }}
        />
      )}

      <div className="flex gap-10 w-full max-w-5xl z-50">
        {Object.entries(columns).map(([columnName, cards]) => (
          <div
            key={columnName}
            className="bg-white rounded-xl shadow-lg flex-1 p-6 min-h-[400px] border border-gray-200 relative"
            onDragOver={(e) => handleDragOver(columnName, e, null)}
            onDrop={(e) => handleDrop(columnName, e)}
          >
            <div className="space-y-4">
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  draggable
                  onDragStart={(e) => handleDragStart(card, columnName, e)}
                  onDragEnd={resetDrag}
                  onDragOver={(e) => handleDragOver(columnName, e, idx)}
                  className={`flex items-center justify-center shadow-sm rounded-lg p-4 cursor-grab transition-transform hover:scale-105 hover:shadow-md ${
                    draggedCard?.card.id === card.id ? "opacity-50" : ""
                  }`}
                  style={{ background: card.color }}
                >
                  {card.text}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
