import { useEffect, useRef, useState } from 'react';

export const handleDragStart = (e, item) => {
    const dragItem = JSON.stringify(item);
    e.dataTransfer.setData('text/html', dragItem);
};

const useDrag = ({ item, setDragging, xFixed, yFixed, containerRef }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
    const nodeRef = useRef(null);
    const dragOffset = useRef({ x: 0, y: 0 });

    const onDragStart = (e) => {
        setDragging?.(true);
        setIsDragging(true);

        // Hide default drag image
        const emptyImg = new Image();
        emptyImg.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=";
        e.dataTransfer.setDragImage(emptyImg, 0, 0);

        // Get element position relative to the document (ignores transforms)
        const rect = nodeRef.current.getBoundingClientRect();
        const scrollLeft = window.scrollX || document.documentElement.scrollLeft;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;

        dragOffset.current = {
            x: e.pageX - (rect.left + scrollLeft),
            y: e.pageY - (rect.top + scrollTop),
        };

        setDragPosition({
            x: e.pageX - dragOffset.current.x,
            y: e.pageY - dragOffset.current.y,
        });

        handleDragStart(e, item);
    };

    const onDragEnd = () => {
        setDragging?.(false);
        setIsDragging(false);
    };

    useEffect(() => {
        if (!isDragging) return;

        const updatePosition = (clientX, clientY, pageX, pageY) => {
            if (clientX === 0 && clientY === 0) return; // prevent invalid events

            // If xFixed, restrict only the y position based on container boundaries
            const containerRect = containerRef.current.getBoundingClientRect();
            
            if (xFixed) {
                // Get the container's bounding rect

                // Calculate the new Y position, restricting it to the container's bottom
                const maxY = containerRect.bottom - dragOffset.current.y;
                const minY = containerRect.top - dragOffset.current.y;

                const newY = Math.min(Math.max(pageY - dragOffset.current.y, minY), maxY);

                setDragPosition({
                    x: containerRect.left,
                    y: newY,
                });
            }

            else if (yFixed) {
                setDragPosition({
                    x: pageX - dragOffset.current.x,
                    y: containerRect.top
                });
            }
            else {
                setDragPosition({
                    x: pageX - dragOffset.current.x,
                    y: pageY - dragOffset.current.y,
                });
            }
        };

        const handleDragOver = (e) => updatePosition(e.clientX, e.clientY, e.pageX, e.pageY);
        const handleDrag = (e) => updatePosition(e.clientX, e.clientY, e.pageX, e.pageY);

        window.addEventListener("dragover", handleDragOver);
        document.addEventListener("drag", handleDrag);

        return () => {
            window.removeEventListener("dragover", handleDragOver);
            document.removeEventListener("drag", handleDrag);
        };
    }, [isDragging, xFixed, containerRef]); // Added containerRef as dependency

    return {
        nodeRef,
        isDragging,
        dragPosition, // position relative to body, unaffected by scale/transform
        onDragStart,
        onDragEnd,
    };
};

export default useDrag;

