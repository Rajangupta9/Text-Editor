import { createPortal } from "react-dom";
import useDrag from "../hook/useDrag";
import { useDragContext } from "./DraggableList";
import { useRef } from "react";

const ListItem = ({
    item,
    index,
    children,
    style,
    className,
    offset = { x: 0, y: 0 },
    dragHandler = true,
    leftFixed
}) => {

    const {
        isOver,
        handleDrop,
        handleDragOver,
        handleDragLeave,
        handleLiveReorder,
        xFixed,
        yFixed,
        dragIndex,
        setDragIndex,
        containerRef,
    } = useDragContext();

    const draggedItemRef = useRef(children);



    const { nodeRef, isDragging, dragPosition, onDragStart, onDragEnd } = useDrag({
        item,
        xFixed,
        yFixed,
        containerRef
    });

    const handleDragStart = (e) => {
        e.stopPropagation();
        draggedItemRef.current = children;
        onDragStart(e);
        setDragIndex(index);
    };

    const handleDragEnd = (e) => {
        e.stopPropagation();
        handleDragLeave(e);
        if (!dragHandler) {
            onDragEnd(e);
        }
    };

    const defaultStyle = {
        position: 'relative',
        userSelect: 'none',
        display: 'flex',
        gap: 8,
        opacity: dragIndex === index ? 0.5 : 1,
        backgroundColor: isOver === index && dragIndex !== index ? '#d1e3ff' : 'transparent',
        transition: 'backgroundColor 0.3s ease',
    };

    const listItemStyle = { ...defaultStyle, ...style };

    const DragIcon = () => (
        <div style={{ cursor: 'grab' }}>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                shapeRendering="crispEdges"
            >
                <circle cx="5" cy="5" r="1" fill="#808080" />
                <circle cx="5" cy="9" r="1" fill="#808080" />
                <circle cx="5" cy="13" r="1" fill="#808080" />
                <circle cx="10" cy="5" r="1" fill="#808080" />
                <circle cx="10" cy="9" r="1" fill="#808080" />
                <circle cx="10" cy="13" r="1" fill="#808080" />
            </svg>
        </div>
    );

    return (
        <div>
            <div
                ref={nodeRef}
                onDragOver={(e) => handleLiveReorder(e, index)}
                style={listItemStyle}
                // onDragOver={(e) => handleDragOver(e, index)}
                // onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                draggable={!dragHandler}
                onDragStart={!dragHandler ? handleDragStart : null}
                className={`${className} ${isOver === index ? 'parent' : ''}`}
            >
                {dragHandler && (
                    <div
                        draggable
                        onDragStart={handleDragStart}
                        onDragEnd={onDragEnd}
                        style={{
                            cursor: 'grab',
                            position: 'absolute',
                            top: '8px',
                            left: '8px'
                        }}
                    >
                        <DragIcon />
                    </div>
                )}

                <div style={{ width: '100%' }}>
                    {children}
                </div>
            </div>

            {/* ✅ Only render the specific dragged child */}
            {isDragging && (
                <div
                    style={{
                        ...listItemStyle,
                        left: leftFixed ? leftFixed : dragPosition.x + offset?.x,
                        top: dragPosition.y + offset?.y,
                        position: 'fixed',
                        pointerEvents: 'none',
                        zIndex: 10,
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        width: nodeRef.current?.offsetWidth || 'auto',
                        opacity: 1,
                    }}
                    className={className}
                >
                    {dragHandler && (
                        <div
                            style={{
                                cursor: 'grab',
                                position: 'absolute',
                                top: '8px',
                                left: '8px'
                            }}
                        >
                            <DragIcon />
                        </div>
                    )}
                    <div style={{ width: '100%' }}>
                        {draggedItemRef.current}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListItem;