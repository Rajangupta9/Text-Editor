// // getTypography

export const getTypography = (editorView) => {

    if (!editorView?.current) return null;
    const { state } = editorView.current;
    const { $from, $to } = state.selection;

    let tagName = null;

    state.doc.nodesBetween($from.pos, $to.pos, (node) => {
        // Check if it's a heading node
        if (node.type.name === 'heading') {
            // Use the level attribute to determine the tag (e.g., h1, h2, h3, etc.)
            const level = node.attrs.level || 1; // Default to level 1 (h1)
            tagName = level;
            return false; // Stop traversal once we've found a heading
        }

        const nodeTagName = node.type.spec.parseDOM?.[0]?.tag || '';

        if (nodeTagName) {
            tagName = nodeTagName; // Capture the tag name
            return false; // Stop traversal once we've found the tag
        }

        return true;
    });

    return tagName === 'p' ? 'paragraph' : tagName;
};

// font family
export const getFontFamily = (editorView) => {
    if (!editorView?.current) return null;

    const { state } = editorView.current;
    const { selection } = state;
    const { $from, empty } = selection;

    let fontFamily = null;

    // 1. If there's storedMarks (used for newly typed text), check there first
    const storedMarks = state.storedMarks || ($from.marks && $from.marks());

    if (storedMarks) {
        for (const mark of storedMarks) {
            if (mark.type.name === 'fontFamily') {
                return mark.attrs.fontFamily;
            }
        }
    }

    // 2. If not found, scan selected nodes (handles range selection)
    state.doc.nodesBetween(selection.from, selection.to, (node) => {
        if (node.isText || node.isBlock) {
            for (const mark of node.marks) {
                if (mark.type.name === 'fontFamily') {
                    fontFamily = mark.attrs.fontFamily;
                    return false; // stop traversal
                }
            }
        }
        return true;
    });

    // 3. If still not found, fallback: check parent node (e.g., heading at cursor)
    if (!fontFamily) {
        const parentMarks = $from.parent.marks || [];
        for (const mark of parentMarks) {
            if (mark.type.name === 'fontFamily') {
                fontFamily = mark.attrs.fontFamily;
                break;
            }
        }
    }

    return fontFamily ? fontFamily : 'Arial';
};

//get font size
export const getFontSize = (editorView) => {
    if (!editorView?.current) return null;

    const { state } = editorView.current;
    const { selection } = state;
    const { $from, empty } = selection;

    let fontSize = null;

    // 1. Check for stored marks only if the selection is empty (cursor position)
    if (empty) {
        const storedMarks = state.storedMarks || ($from.marks && $from.marks());
        if (storedMarks) {
            for (const mark of storedMarks) {
                if (mark.type.name === 'fontSize') {
                    return mark.attrs.size; // Return the font size from stored marks if available
                }
            }
        }
    }

    // 2. Check nodes in the selection
    state.doc.nodesBetween(selection.from, selection.to, (node) => {
        if (node.isText || node.isBlock) {
            for (const mark of node.marks) {
                if (mark.type.name === 'fontSize') {
                    fontSize = mark.attrs.size;
                    return false; // stop traversal
                }
            }
        }
        return true;
    });

    // 3. Fallback: check parent node's marks
    if (!fontSize) {
        const parentMarks = $from.parent.marks || [];
        for (const mark of parentMarks) {
            if (mark.type.name === 'fontSize') {
                fontSize = mark.attrs.size;
                break;
            }
        }
    }

    return fontSize;
};

//text color
export const getTextColor = (editorView) => {
    if (!editorView?.current) return null;

    const { state } = editorView.current;
    const { selection } = state;
    const { $from } = selection;

    let textColor = null;

    // 1. Check stored marks first (used when typing)
    const storedMarks = state.storedMarks || ($from.marks && $from.marks());
    if (storedMarks) {
        for (const mark of storedMarks) {
            if (mark.type.name === 'textColor') {
                return mark.attrs.color;
            }
        }
    }

    // 2. Scan selected nodes for textColor marks
    state.doc.nodesBetween(selection.from, selection.to, (node) => {
        if (node.isText || node.isBlock) {
            for (const mark of node.marks) {
                if (mark.type.name === 'textColor') {
                    textColor = mark.attrs.color;
                    return false; // stop traversal
                }
            }
        }
        return true;
    });

    // 3. Fallback: check parent node's marks (e.g., heading)
    if (!textColor) {
        const parentMarks = $from.parent.marks || [];
        for (const mark of parentMarks) {
            if (mark.type.name === 'textColor') {
                textColor = mark.attrs.color;
                break;
            }
        }
    }

    return textColor;
};

export const getBackgroundColor = (editorView) => {
    if (!editorView?.current) return null;

    const { state } = editorView.current;
    const { selection } = state;
    const { $from } = selection;

    let backgroundColor = null;

    // 1. Check stored marks first (used when typing)
    const storedMarks = state.storedMarks || ($from.marks && $from.marks());
    if (storedMarks) {
        for (const mark of storedMarks) {
            if (mark.type.name === 'backgroundColor') {
                return mark.attrs.background;
            }
        }
    }

    // 2. Scan selected nodes for backgroundColor marks
    state.doc.nodesBetween(selection.from, selection.to, (node) => {
        if (node.isText || node.isBlock) {
            for (const mark of node.marks) {
                if (mark.type.name === 'backgroundColor') {
                    backgroundColor = mark.attrs.background;
                    return false; // stop traversal
                }
            }
        }
        return true;
    });

    // 3. Fallback: check parent node's marks (e.g., heading)
    if (!backgroundColor) {
        const parentMarks = $from.parent.marks || [];
        for (const mark of parentMarks) {
            if (mark.type.name === 'backgroundColor') {
                backgroundColor = mark.attrs.backgroundsdfgdfg;
                break;
            }
        }
    }

    return backgroundColor;
};


// Get the link from the current selection or document
export const getLink = (editorView) => {
    if (!editorView?.current) return null;

    const { state } = editorView.current;
    const { selection } = state;
    const { $from } = selection;

    let link = null;

    // 1. Check stored marks first (used when typing)
    const storedMarks = state.storedMarks || ($from.marks && $from.marks());
    if (storedMarks) {
        for (const mark of storedMarks) {
            if (mark.type.name === 'link') {
                return mark.attrs.href;  // Return the URL of the link
            }
        }
    }

    // 2. Scan selected nodes for link marks
    state.doc.nodesBetween(selection.from, selection.to, (node) => {
        if (node.isText || node.isBlock) {
            for (const mark of node.marks) {
                if (mark.type.name === 'link') {
                    link = mark.attrs.href;  // Set the link URL
                    return false; // Stop traversal after finding the first link
                }
            }
        }
        return true;
    });

    // 3. Fallback: check parent node's marks (e.g., heading or block)
    if (!link) {
        const parentMarks = $from.parent.marks || [];
        for (const mark of parentMarks) {
            if (mark.type.name === 'link') {
                link = mark.attrs.href;
                break;
            }
        }
    }

    return link;
};



