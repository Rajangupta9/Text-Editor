import React, { forwardRef } from 'react';
import { useSortableContext } from './SortableList';

export const SortableItem = ({ item, index, isDragging = false, isOverlay = false, style, children }) => {


    const { isDropping, calculateTranslateY, dragState, handlePointerDown: onPointerDown, setItemRef, dragHandler } = useSortableContext()
    const { isPlaceholder, translateY } = calculateTranslateY({ item, dragState, index })

    const newDragging = isDragging ? isDragging : isPlaceholder

    /* ---------- Base ---------- */

    const baseStyle = {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: 16,
        marginBottom: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderStyle: 'solid',
        boxSizing: 'border-box',
        userSelect: 'none',
        touchAction: 'none',
        willChange: 'transform',
        backgroundColor: '#ffffff',
    };

    /* ---------- State ---------- */

    let stateStyle = {};
    let cursorStyle = {};

    if (!dragHandler) {
        cursorStyle.cursor = isOverlay ? 'grabbing' : 'grab';
    }

    if (isOverlay) {
        stateStyle = {
            zIndex: 100,
            borderColor: '#6366f1',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            transform: 'scale(1.05)',
            outline: '1px solid rgba(99,102,241,0.2)',
            cursor: dragHandler ? 'grabbing' : undefined,
        };
    } else if (newDragging) {
        stateStyle = {
            zIndex: 0,
            opacity: 0.4,
            backgroundColor: '#f8fafc',
            borderStyle: 'dashed',
            borderColor: '#94a3b8',
            boxShadow: 'none',
        };
    } else {
        stateStyle = {
            borderColor: '#e2e8f0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        };
    }

    /* ---------- Pointer Handling ---------- */

    const containerHandlers =
        !dragHandler && !newDragging && !isOverlay
            ? { onPointerDown }
            : {};

    /* ---------- Drag Handle ---------- */

    const dragHandlerStyle = {
        padding: 8,
        margin: -8,
        color: '#94a3b8',
        cursor: isOverlay ? 'grabbing' : 'grab',
        visibility: newDragging && !isOverlay ? 'hidden' : 'visible',
        touchAction: 'none',
        transition: 'color 0.2s ease',
    };


    return (
        <div
            ref={(el) => setItemRef(el, index)}
            // ref={ref}
            style={{
                ...baseStyle,
                ...stateStyle,
                ...cursorStyle,

                transform: `translate3d(0, ${translateY}px, 0)`,
                transition: isDropping
                    ? 'none'
                    : newDragging
                        ? 'transform 0.1s linear'
                        : 'transform 0.1s cubic-bezier(0.2, 0, 0, 1)',
                zIndex: newDragging ? 0 : 10,

                ...style,
            }}
            // {...containerHandlers}
            onPointerDown={(e) => !dragHandler && !newDragging && !isOverlay ? onPointerDown(e, index, item) : null}
        >
            {/* Drag Handle */}
            {dragHandler && (
                <div
                    onPointerDown={(e) => isOverlay ? undefined : onPointerDown(e, index, item)}
                    style={dragHandlerStyle}
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="9" cy="12" r="1" />
                        <circle cx="9" cy="5" r="1" />
                        <circle cx="9" cy="19" r="1" />
                        <circle cx="15" cy="12" r="1" />
                        <circle cx="15" cy="5" r="1" />
                        <circle cx="15" cy="19" r="1" />
                    </svg>
                </div>
            )}


            <div>
                {children}
            </div>

        </div>
    );
};
