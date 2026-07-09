import React, { useState, useRef, useCallback, useEffect, useContext, createContext } from 'react';
import { SortableItem } from './SortableItem'; // Keep this as a separate component


const SortableContext = createContext()

export const useSortableContext = () => {
    return useContext(SortableContext)
}


export const SortableList = ({ items, setItems, lockAxis = 'y', bounded = true, dragHandler, children }) => {

    const [dragState, setDragState] = useState({
        isDragging: false,
        draggedId: null,
        initialIndex: -1,
        currentIndex: -1,
        startY: 0,
        currentY: 0,
        startX: 0,
        currentX: 0,
        itemHeights: [],
        itemTops: [],
        itemWidths: [],
        itemLefts: [],
        containerWidth: 0,
        containerHeight: 0,
    });
    const [isDropping, setIsDropping] = useState(false);

    const listRef = useRef(null);
    const itemRefs = useRef([]);

    const setItemRef = useCallback((el, index) => {
        itemRefs.current[index] = el;
    }, []);

    const handlePointerDown = (e, index, item) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const list = listRef.current;
        if (!list) return;

        const tops = [];
        const heights = [];
        const lefts = [];
        const widths = [];
        const listRect = list.getBoundingClientRect();

        itemRefs.current.forEach((el) => {
            if (el) {
                const rect = el.getBoundingClientRect();
                tops.push(rect.top - listRect.top);
                heights.push(rect.height);
                lefts.push(rect.left - listRect.left);
                widths.push(rect.width);
            } else {
                tops.push(0);
                heights.push(0);
                lefts.push(0);
                widths.push(0);
            }
        });

        const totalHeight = heights.reduce((acc, h) => acc + h + 12, 0) - 12;

        setDragState({
            isDragging: true,
            draggedId: item.id,
            initialIndex: index,
            currentIndex: index,
            startY: e.clientY,
            currentY: e.clientY,
            startX: e.clientX,
            currentX: e.clientX,
            itemHeights: heights,
            itemTops: tops,
            itemLefts: lefts,
            itemWidths: widths,
            containerWidth: listRect.width,
            containerHeight: totalHeight,
        });
    };

    const handlePointerMove = useCallback(
        (e) => {
            if (!dragState.isDragging) return;

            const {
                startY,
                startX,
                initialIndex,
                itemTops,
                itemHeights,
                itemLefts,
                itemWidths,
                containerWidth,
                containerHeight,
            } = dragState;

            const currentY = e.clientY;
            const currentX = e.clientX;

            let dx = currentX - startX;
            let dy = currentY - startY;

            if (lockAxis === 'y') dx = 0;
            if (lockAxis === 'x') dy = 0;

            if (bounded) {
                const originalTop = itemTops[initialIndex];
                const itemH = itemHeights[initialIndex];
                const originalLeft = itemLefts[initialIndex];
                const itemW = itemWidths[initialIndex];

                const maxUp = -originalTop;
                const maxDown = containerHeight - (originalTop + itemH);
                dy = Math.max(maxUp, Math.min(maxDown, dy));

                const maxLeft = -originalLeft;
                const maxRight = containerWidth - (originalLeft + itemW);
                dx = Math.max(maxLeft, Math.min(maxRight, dx));
            }

            const overlayTop = itemTops[initialIndex] + dy;
            const overlayCenterY = overlayTop + itemHeights[initialIndex] / 2;

            let closestIndex = -1;
            let minDistance = Infinity;
            let accumulatedTop = 0;

            for (let i = 0; i < items.length; i++) {
                const h = itemHeights[i];
                const center = accumulatedTop + h / 2;
                const dist = Math.abs(overlayCenterY - center);
                if (dist < minDistance) {
                    minDistance = dist;
                    closestIndex = i;
                }
                accumulatedTop += h + 12;
            }

            setDragState((prev) => ({
                ...prev,
                currentY,
                currentX,
                currentIndex: closestIndex,
            }));
        },
        [dragState, items.length, lockAxis, bounded]
    );

    const handlePointerUp = useCallback(() => {
        if (!dragState.isDragging) return;

        if (dragState.initialIndex !== dragState.currentIndex) {
            setItems((prev) => {
                const newItems = [...prev];
                const [moved] = newItems.splice(dragState.initialIndex, 1);
                newItems.splice(dragState.currentIndex, 0, moved);
                return newItems;
            });
        }

        setIsDropping(true);
        setDragState({
            isDragging: false,
            draggedId: null,
            initialIndex: -1,
            currentIndex: -1,
            startY: 0,
            currentY: 0,
            startX: 0,
            currentX: 0,
            itemHeights: [],
            itemTops: [],
            itemWidths: [],
            itemLefts: [],
            containerWidth: 0,
            containerHeight: 0,
        });

        requestAnimationFrame(() => {
            setTimeout(() => setIsDropping(false), 50);
        });
    }, [dragState]);

    useEffect(() => {
        if (dragState.isDragging) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
        }
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [dragState.isDragging, handlePointerMove, handlePointerUp]);


    const draggedItem =
        dragState.isDragging && dragState.initialIndex !== -1
            ? items[dragState.initialIndex]
            : null;

    let overlayStyle = {};
    if (dragState.isDragging && draggedItem) {
        const { initialIndex, itemTops, itemHeights, itemLefts, itemWidths, startX, startY, currentX, currentY, containerWidth, containerHeight } = dragState;

        let dx = currentX - startX;
        let dy = currentY - startY;

        if (lockAxis === 'y') dx = 0;
        if (lockAxis === 'x') dy = 0;

        if (bounded) {
            const itemH = itemHeights[initialIndex];
            const itemW = itemWidths[initialIndex];
            const originalTop = itemTops[initialIndex];
            const originalLeft = itemLefts[initialIndex];

            const maxUp = -originalTop;
            const maxDown = containerHeight - (originalTop + itemH);
            dy = Math.max(maxUp, Math.min(maxDown, dy));

            const maxLeft = -originalLeft;
            const maxRight = containerWidth - (originalLeft + itemW);
            dx = Math.max(maxLeft, Math.min(maxRight, dx));
        }

        overlayStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: itemHeights[initialIndex] + 'px',
            transform: `translate3d(${dx}px, ${itemTops[initialIndex] + dy}px, 0)`,
            pointerEvents: 'none',
        };
    }

    const calculateTranslateY = ({ item, dragState, index }) => {

        const { initialIndex, currentIndex, itemHeights, itemTops, isDragging, draggedId } = dragState;

        const isPlaceholder = isDragging && draggedId === item._id;

        let translateY = 0;

        if (isDragging) {

            if (isPlaceholder) {
                translateY = itemTops[currentIndex] - itemTops[initialIndex];
            } else {
                const draggedHeight = itemHeights[initialIndex];
                const gap = 12;
                if (initialIndex < currentIndex) {
                    if (index > initialIndex && index <= currentIndex) {
                        translateY = -(draggedHeight + gap);
                    }
                } else if (initialIndex > currentIndex) {
                    if (index >= currentIndex && index < initialIndex) {
                        translateY = draggedHeight + gap;
                    }
                }
            }
        }

        return { isPlaceholder, translateY }
    }

    const value = {
        dragHandler,
        isDropping,
        dragState,
        calculateTranslateY,
        setItemRef,
        handlePointerDown,
    }

    return (
        <SortableContext.Provider value={value}>
            <div ref={listRef} style={{ position: 'relative' }}>
                {/* {items.map((item, index) => {
                    return (
                        <SortableItem
                            key={item.id}
                            index={index}
                            item={item}
                        >
                            {children}
                        </SortableItem>
                    );
                })} */}
                {children}

                {draggedItem && dragState.isDragging && (
                    <SortableItem
                        item={draggedItem}
                        index={dragState.initialIndex}
                        isDragging={true}
                        isOverlay={true}
                        style={overlayStyle}
                    >
                        {children}
                    </SortableItem>
                )}
            </div>
        </SortableContext.Provider>
    );
};
