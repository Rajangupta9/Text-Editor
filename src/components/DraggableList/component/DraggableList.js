import { createContext, useContext, useRef, useState } from "react";


const DragContext = createContext()

export const useDragContext = () => {
    return useContext(DragContext)
}

const DraggableList = ({
    children,
    items,
    setItems,
    style,
    xFixed = false,
    yFixed = false,
    type = 'move',
    className
}) => {

    const [isOver, setIsOver] = useState(null);
    const [dragIndex, setDragIndex] = useState(null);

    const containerRef = useRef(null);

    const handleReorder = (e, targetIndex) => {
        e.preventDefault();
        if (dragIndex === null || dragIndex === targetIndex) return;

        const newItems = [...items];
        const draggedItem = newItems[dragIndex];
        newItems[dragIndex] = newItems[targetIndex];
        newItems[targetIndex] = draggedItem;

        setItems(newItems);
        setDragIndex(null);
        setIsOver(null);
    };

    const handleMove = (e, targetIndex) => {
        e.preventDefault();
        if (dragIndex === null || dragIndex === targetIndex) return;

        const newItems = [...items];

        // Move the item to the position after the target
        if (dragIndex < targetIndex) {
            const draggedItem = newItems[dragIndex];
            newItems.splice(dragIndex, 1); // Remove dragged item from its current position
            newItems.splice(targetIndex, 0, draggedItem); // Insert the dragged item after the target
        } else {
            const draggedItem = newItems[dragIndex];
            newItems.splice(dragIndex, 1); // Remove dragged item from its current position
            newItems.splice(targetIndex, 0, draggedItem); // Insert the dragged item at the target index
        }

        setItems(newItems);
        setDragIndex(null);
        setIsOver(null);
    };

    const handleLiveReorder = (e, index) => {
        e.preventDefault();
        if (dragIndex === null || dragIndex === index) return;

        const bounding = e.currentTarget.getBoundingClientRect();
        const offset = e.clientY - bounding.top;

        // If the cursor passes halfway through the item
        const shouldSwapDown = dragIndex < index && offset > bounding.height / 2;
        const shouldSwapUp = dragIndex > index && offset < bounding.height / 2;

        if (shouldSwapDown || shouldSwapUp) {
            const newItems = [...items];
            const draggedItem = newItems[dragIndex];

            newItems.splice(dragIndex, 1);
            newItems.splice(index, 0, draggedItem);

            setItems(newItems);

            // Update the new drag index after swapping
            setDragIndex(index);
        }
    };

    const handleDrop = type === 'move' ? handleMove : handleReorder;


    const handleDragOver = (e, index) => {
        e.preventDefault();
        setIsOver(index);
    };

    const handleDragLeave = () => {
        setDragIndex(null)
        setIsOver(null);
    };

    const values = {
        handleDrop,
        handleDragOver,
        handleDragLeave,
        handleLiveReorder,
        isOver,
        xFixed,
        yFixed,
        dragIndex,
        setDragIndex,
        containerRef,
    }

    return (
        <DragContext.Provider value={values}>
            <div
                ref={containerRef}
                className={className}
                style={style}
            >
                {children}
            </div>
        </DragContext.Provider>
    );
};

export default DraggableList;

