import { wrapInList } from "prosemirror-schema-list";
import { AllSelection, NodeSelection, TextSelection } from "prosemirror-state";
import { fakeSelectionPluginKey } from "./Plugins";

const toggleMark = (markType) => (state, dispatch) => {
    const { selection, schema, tr } = state;
    const { from, to, empty } = selection;

    if (empty) {
        // Handle caret (no selection)
        const currentMarks = state.storedMarks || selection.$from.marks();
        if (markType.isInSet(currentMarks)) {
            tr.removeStoredMark(markType);
        } else {
            tr.addStoredMark(markType.create());
        }

        if (dispatch) dispatch(tr);
        return true;
    } else {
        // Handle range selection
        const hasMark = state.doc.rangeHasMark(from, to, markType);

        if (hasMark) {
            tr.removeMark(from, to, markType);
        } else {
            tr.addMark(from, to, markType.create());
        }
        // tr.setSelection(TextSelection.create(tr.doc, from, to));
        if (dispatch) dispatch(tr.scrollIntoView());
        return true;
    }
};

export const toggleMarkType = (markType) => (state, dispatch) => {
    const mark = state.schema.marks[markType];
    if (!mark) return false;
    return toggleMark(mark)(state, dispatch);
};

export const setHeading = (level) => (state, dispatch) => {
    const { schema, selection } = state;
    const { from, to } = selection;
    const heading = schema.nodes.heading;

    if (!heading) return false;

    let tr = state.tr;

    // Convert paragraph to heading and preserve marks
    state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type === schema.nodes.paragraph || node.type === heading) {
            tr.setNodeMarkup(pos, heading, { level }, node.marks);
        }
    });

    if (dispatch && tr.docChanged) dispatch(tr.scrollIntoView());

    return true;
};

export const setParagraph = () => (state, dispatch) => {
    const { $from, $to } = state.selection;
    const paragraph = state.schema.nodes.paragraph;

    const tr = state.tr;
    state.doc.nodesBetween($from.pos, $to.pos, (node, pos) => {
        if (node.type.name === 'heading') {
            tr.setNodeMarkup(pos, paragraph);
        }
    });

    if (dispatch) dispatch(tr);
    return true;
};

export const setClassName = (className, style) => (state, dispatch) => {
    const { schema, selection, doc } = state;
    const { from, to, empty, $from } = selection;

    let tr = state.tr;
    if (empty) {
        const parentPos = $from.before($from.depth);
        const parentNode = $from.node($from.depth);

        if (parentNode.type.name === 'paragraph' || parentNode.type.name.startsWith('heading')) {
            tr.setNodeMarkup(parentPos, undefined, {
                ...parentNode.attrs,
                class: className,
            });
        }
    } else {
        doc.nodesBetween(from, to, (node, pos) => {
            if (node.isBlock && (node.type.name === 'paragraph' || node.type.name.startsWith('heading'))) {
                tr.setNodeMarkup(pos, undefined, {
                    ...node.attrs,
                    class: className,
                });
            }
        });
    }
    const markTypes = ['strong', 'em', 'underline', 'fontSize', 'fontFamily', 'letterSpacing'];
    const updateMarks = (rangeFrom, rangeTo) => {
        markTypes.forEach((type) => {
            const mark = schema.marks[type];
            if (mark) tr.removeMark(rangeFrom, rangeTo, mark);
        });
        if (style.fontSize && schema.marks.fontSize) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.fontSize.create({ size: style.fontSize }));
        }

        if (style.fontFamily && schema.marks.fontFamily) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.fontFamily.create({ fontFamily: style.fontFamily }));
        }

        if (style.letterSpacing && schema.marks.letterSpacing) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.letterSpacing.create({ spacing: style.letterSpacing }));
        }

        if (style.bold && schema.marks.strong) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.strong.create());
        }

        if (style.italic && schema.marks.em) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.em.create());
        }

        if (style.underline && schema.marks.underline) {
            tr.addMark(rangeFrom, rangeTo, schema.marks.underline.create());
        }
    };

    if (empty) {
        let nodeStartPos = null;

        doc.nodesBetween(from, from + 1, (node, pos) => {
            if (node.type === schema.nodes.heading || node.type === schema.nodes.paragraph) {
                nodeStartPos = pos;
            }
        });

        if (nodeStartPos !== null) {
            const node = doc.nodeAt(nodeStartPos);
            if (node) {
                const nodeEndPos = nodeStartPos + node.nodeSize;
                updateMarks(nodeStartPos, nodeEndPos);
            }
        }
    } else {
        updateMarks(from, to);
    }
    if (tr.docChanged) {
        dispatch(tr);
    }
};

export const removeFontSize = (state, dispatch) => {
    const { schema, tr, selection } = state;
    const { from, to } = selection;
    const markType = schema.marks.fontSize;

    if (!markType) return false; // If fontSize mark doesn't exist in the schema, do nothing

    // Check if there's actually a fontSize mark in the selected range
    let hasFontSize = false;

    state.doc.nodesBetween(from, to, (node) => {
        if (markType.isInSet(node.marks)) {
            hasFontSize = true;
            return false; // Stop once we find a fontSize mark
        }
    });

    // If there's no fontSize mark, do nothing
    if (!hasFontSize) return false;

    // Remove the fontSize mark from the selected range
    tr.removeMark(from, to, markType);

    if (dispatch) dispatch(tr.scrollIntoView()); // Apply the transaction and scroll into view

    return true;
};

export const setTextAlign = (align) => (state, dispatch) => {
    const { tr, selection, schema } = state;
    const { from, to } = selection;
    let modified = false;

    state.doc.nodesBetween(from, to, (node, pos) => {
        if (
            node.type === schema.nodes.paragraph ||
            node.type === schema.nodes.heading
        ) {
            if (node.attrs.textAlign !== align) {
                tr.setNodeMarkup(pos, null, {
                    ...node.attrs,
                    textAlign: align,
                });
                modified = true;
            }
        }
    });

    if (modified && dispatch) dispatch(tr);
    return modified;
};

export const applyFontSize = (size) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const { from, to } = selection;
    const markType = schema.marks.fontSize;

    if (!markType) return false;

    const attrs = { size };

    tr.addMark(from, to, markType.create(attrs));
    dispatch(tr.scrollIntoView());
    return true;
};

export const applyFontFamily = (fontFamily) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const { from, to, empty } = selection;
    const markType = schema.marks.fontFamily;

    if (!markType) return false;

    const fontFamilyMark = markType.create({ fontFamily });

    if (empty) {
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, fontFamilyMark);
    } else {
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, fontFamilyMark);
    }
    tr.addStoredMark(fontFamilyMark);

    if (dispatch) dispatch(tr);
    return true;
};

export const applyLink = (href) => (state, dispatch) => {
    const { schema, selection, tr } = state;
    const markType = schema.marks.link;
    const underline = schema.marks.underline;
    const textColor = schema.marks.textColor;

    if (!markType) return false;

    if (!href) {
        tr.removeMark(selection.from, selection.to, markType);
    } else {
        const attrs = { href };
        tr.addMark(selection.from, selection.to, markType.create(attrs));
        tr.addMark(selection.from, selection.to, underline.create());
        tr.addMark(selection.from, selection.to, textColor.create({ color: '#6D28D9' }));
    }

    if (dispatch) dispatch(tr.scrollIntoView());
    return true;
};

export const setLineHeight = (value) => (state, dispatch) => {
    const { tr, selection, schema } = state;
    const { from, to } = selection;

    tr.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type === schema.nodes.paragraph || node.type === schema.nodes.heading) {
            tr.setNodeMarkup(pos, node.type, {
                ...node.attrs,
                lineHeight: value,
            });
        }
    });

    if (dispatch) dispatch(tr.scrollIntoView());
    return true;
};

export const applyLetterSpacing = (spacing) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const { from, to } = selection;
    const markType = schema.marks.letterSpacing;

    if (!markType) return false;

    const attrs = { spacing };
    tr.addMark(from, to, markType.create(attrs));
    if (dispatch) dispatch(tr.scrollIntoView());
    return true;
};

export const applyCase = (caseType) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const { from, to, empty } = selection;

    const uppercaseMark = schema.marks.uppercase;
    const lowercaseMark = schema.marks.lowercase;

    if (!uppercaseMark || !lowercaseMark) return false;

    // Determine which mark to apply
    const applyMark = caseType === 'uppercase' ? uppercaseMark : lowercaseMark;

    // Check if the mark is already applied to the entire selection
    let alreadyApplied = true;
    state.doc.nodesBetween(from, to, (node) => {
        if (node.isText && !applyMark.isInSet(node.marks)) {
            alreadyApplied = false;
        }
    });

    // Step 1: Remove both marks
    tr.removeMark(from, to, uppercaseMark);
    tr.removeMark(from, to, lowercaseMark);

    // Step 2: Apply only if it wasn't already fully applied
    if (!alreadyApplied) {
        tr.addMark(from, to, applyMark.create());
    }

    if (dispatch) dispatch(tr);
    return true;
};

// Enhanced list toggle function that allows switching between list types
export const toggleList = (listType) => (state, dispatch) => {
    const { selection } = state;
    const { $from, $to } = selection;

    // Check what type of lists exist in the selection
    let hasTargetList = false;  // Does the target list type exist in selection
    let hasOtherList = false;   // Does any other list type exist in selection
    let otherListType = null;   // The other list type if found

    // All list types in the schema
    const listTypes = [state.schema.nodes.bullet_list, state.schema.nodes.ordered_list];
    const otherListTypes = listTypes.filter(type => type !== listType);

    // Check for existing lists in the selection
    state.doc.nodesBetween($from.pos, $to.pos, (node) => {
        if (node.type === listType) {
            hasTargetList = true;
        } else if (otherListTypes.includes(node.type)) {
            hasOtherList = true;
            otherListType = node.type;
        }
        return true;
    });

    // Case 1: If target list type exists, remove it
    if (hasTargetList) {
        // Find all list nodes of target type in the selection
        const listNodes = [];
        state.doc.nodesBetween($from.pos, $to.pos, (node, pos) => {
            if (node.type === listType) {
                listNodes.push({ node, pos });
            }
            return true;
        });

        if (listNodes.length > 0) {
            // Start with a fresh transaction
            let tr = state.tr;

            // Sort lists from bottom to top to avoid position shifts
            const sortedLists = [...listNodes].sort((a, b) => b.pos - a.pos);

            for (const { node, pos } of sortedLists) {
                // Create a fragment containing paragraphs from list items
                const contentNodes = [];

                // Process each list item in the list
                node.forEach(listItem => {
                    // For each content block in the list item
                    listItem.content.forEach(contentBlock => {
                        // If it's already a paragraph, use it directly
                        if (contentBlock.type === state.schema.nodes.paragraph) {
                            contentNodes.push(contentBlock);
                        } else {
                            // Otherwise, create a paragraph with the content
                            contentNodes.push(
                                state.schema.nodes.paragraph.create(
                                    null,
                                    contentBlock.content
                                )
                            );
                        }
                    });
                });

                // Create a fragment with all the paragraphs
                const fragment = contentNodes.length > 0
                    ? state.schema.nodes.doc.createChecked(null, contentNodes).content
                    : state.schema.nodes.paragraph.createChecked().content;

                // Replace the list with the fragment
                tr = tr.replaceWith(pos, pos + node.nodeSize, fragment);
            }

            // Apply the transaction
            dispatch(tr);
        }
    }
    // Case 2: If other list type exists but not target type, convert other lists to target type
    else if (hasOtherList) {
        // Find all list nodes of other types in the selection
        const listNodes = [];
        state.doc.nodesBetween($from.pos, $to.pos, (node, pos) => {
            if (otherListTypes.includes(node.type)) {
                listNodes.push({ node, pos });
            }
            return true;
        });

        if (listNodes.length > 0) {
            // Start with a fresh transaction
            let tr = state.tr;

            // Sort lists from bottom to top to avoid position shifts
            const sortedLists = [...listNodes].sort((a, b) => b.pos - a.pos);

            for (const { node, pos } of sortedLists) {
                // Create new list of target type with same list items
                const newList = listType.create(null, node.content);

                // Replace the old list with the new list type
                tr = tr.replaceWith(pos, pos + node.nodeSize, newList);
            }

            // Apply the transaction
            dispatch(tr);
        }
    }
    // Case 3: If no lists exist in selection, create new list of target type
    else {
        wrapInList(listType)(state, (tr) => {
            const { from, to } = tr.selection;
            tr.doc.nodesBetween(from, to, (node, pos) => {
                if (node.isText && node.marks.length) {
                    for (const mark of node.marks) {
                        tr = tr.removeMark(pos, pos + node.nodeSize, mark.type);
                    }
                }
                if (node.isBlock && (node.attrs?.class)) {
                    const { class: _class, ...cleanAttrs } = node.attrs || {};
                    const newNode = node.type.create(
                        cleanAttrs,
                        node.content,
                        node.marks
                    );
                    tr = tr.replaceWith(pos, pos + node.nodeSize, newNode);
                }
                return true;
            });
            dispatch(tr);
        });

    }
};

export const insertHTMLBlock = (html) => {
    return (state, dispatch) => {
        const { schema } = state;

        const htmlBlockType = schema.nodes.htmlBlock;
        if (!htmlBlockType) {
            console.error("htmlBlock node type not found in schema");
            return false;
        }

        const node = htmlBlockType.create({ html });

        const tr = state.tr.replaceSelectionWith(node).scrollIntoView();
        const pos = tr.selection.$from.pos;
        tr.setSelection(NodeSelection.create(tr.doc, pos));

        if (dispatch) {
            dispatch(tr);
        }

        return true;
    };
}

export const createHtmlSpan = (editorView, options = {}) => {
    const { text = '', style = '', dataAttributes = {}, variable } = options;

    const { state, dispatch } = editorView;

    const spanNode = state.schema.nodes.variable.create({
        text,
        style,
        dataAttributes,
        variable
    });

    const tr = state.tr.replaceSelectionWith(spanNode)
    dispatch(tr.scrollIntoView());

    return true;
}


export const applyTextColor = (color) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const markType = schema.marks.textColor;
    if (!markType) return false;

    const { from, to, empty } = selection;
    const colorMark = markType.create({ color });

    if (empty) {
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, colorMark);
    } else {
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, colorMark);
    }
    tr.addStoredMark(colorMark);
    if (dispatch) dispatch(tr);

    return true;
};

export const applyBackgroundColor = (color) => (state, dispatch) => {
    const { schema, tr, selection } = state;
    const markType = schema.marks.backgroundColor;
    if (!markType) return false;
    const { $from } = state.selection;
    const marks = state.storedMarks ?? $from.parent.content.content[0]?.marks;

    const { from, to, empty } = selection;

    const bgColorMark = markType.create({ background: color });

    if (empty) {
        // Apply background color to stored marks for future typing
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, bgColorMark);
    } else {
        // Remove existing backgroundColor mark and apply new one
        tr.removeMark(from, to, markType);
        tr.addMark(from, to, bgColorMark);
    }
    tr.addStoredMark(bgColorMark);

    if (dispatch) dispatch(tr);
    return true;
};

export const applyColorToAllNodes = (color, background) => {
    return (state, dispatch) => {
        const { tr, doc, selection } = state;
        let hasChanged = false;

        doc.nodesBetween(selection.from, selection.to, (node, pos) => {
            if (node.type.name === 'bullet_list' || node.type.name === 'ordered_list' || node.type.name === 'list_item') {

                if (selection.from === pos && selection.to === pos + node.nodeSize) {
                    const newAttrs = {
                        ...node.attrs,
                        color,
                        background,
                    };
                    tr.setNodeMarkup(pos, node.type, newAttrs);
                    hasChanged = true;
                }
            }
            return true;
        });

        // If changes were made (i.e., the entire list was selected), dispatch the transaction
        if (hasChanged && dispatch) {
            dispatch(tr);
            return true;
        }

        // If the selection isn't over an entire list node, return false
        return false;
    };
};

export const resetAllStyling = (state, dispatch, defaultProperties = null) => {
    const { tr, schema, selection, doc } = state;
    const { from, to } = selection;

    doc.nodesBetween(from, to, (node, pos) => {
        if (!node.isText) return;

        // 1️⃣ Remove ALL marks
        node.marks.forEach(mark => {
            tr.removeMark(pos, pos + node.nodeSize, mark.type);
        });


        // 2️⃣ If no defaults → stop here (pure reset)
        if (!defaultProperties) return;

        const {
            bold,
            italic,
            underline,
            fontSize,
            fontFamily,
            letterSpacing,
        } = defaultProperties;

        // 3️⃣ Reapply defaults only if provided
        if (bold && schema.marks.strong) {
            tr.addMark(pos, pos + node.nodeSize, schema.marks.strong.create());
        }

        if (italic && schema.marks.em) {
            tr.addMark(pos, pos + node.nodeSize, schema.marks.em.create());
        }

        if (underline && schema.marks.underline) {
            tr.addMark(pos, pos + node.nodeSize, schema.marks.underline.create());
        }

        if (fontSize && schema.marks.fontSize) {
            tr.addMark(
                pos,
                pos + node.nodeSize,
                schema.marks.fontSize.create({ size: fontSize })
            );
        }

        if (fontFamily && schema.marks.fontFamily) {
            tr.addMark(
                pos,
                pos + node.nodeSize,
                schema.marks.fontFamily.create({ fontFamily })
            );
        }

        if (letterSpacing && schema.marks.letterSpacing) {
            tr.addMark(
                pos,
                pos + node.nodeSize,
                schema.marks.letterSpacing.create({ spacing: letterSpacing })
            );
        }
    });

    if (dispatch) {
        dispatch(tr.scrollIntoView());
        return true;
    }

    return false;
};


export const removeLinkMark = () => (state, dispatch) => {
    const { tr, selection } = state;
    const { from, to } = selection;
    const linkMark = state.schema.marks.link;
    const underlineMark = state.schema.marks.underline;
    const textColorMark = state.schema.marks.textColor;

    if (!linkMark) return false;

    let hasLink = false;

    state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.isText && linkMark.isInSet(node.marks)) {
            hasLink = true;
            if (dispatch) {
                tr.removeMark(pos, pos + node.nodeSize, linkMark);
                tr.removeMark(pos, pos + node.nodeSize, textColorMark);
                tr.removeMark(pos, pos + node.nodeSize, underlineMark);
            }
        }
    });

    if (hasLink && dispatch) {
        dispatch(tr);
        return true;
    }

    return false;
};

export function applyFakeSelection(view) {
    const { from, to } = view.state.selection;
    if (from === to) return;

    view.dispatch(
        view.state.tr
            .setMeta(fakeSelectionPluginKey, { fakeFrom: from, fakeTo: to })
        // .setSelection(TextSelection.create(view.state.doc, to)) // optional: clear selection
    );

    // Blur the editor if needed
    view.dom.blur();
}

export function setupClickOutsideListener(view, inputElement) {
    document.addEventListener("mousedown", (e) => {
        if (
            !view.dom.contains(e.target) &&
            !inputElement.contains(e.target)
        ) {
            view.dispatch(
                view.state.tr.setMeta(fakeSelectionPluginKey, {
                    fakeFrom: null,
                    fakeTo: null
                })
            );
        }
    });
}

export function detectSizeMode(style) {
    if (!style) return 'bestFit';
    if (style.includes('max-width:none') || style.includes('max-width: none')) return 'original';
    return 'bestFit';
}