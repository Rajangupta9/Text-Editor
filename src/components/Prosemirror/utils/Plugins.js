import { baseKeymap } from 'prosemirror-commands';
import { undo, redo, history } from 'prosemirror-history';
import { keymap } from 'prosemirror-keymap';
import { liftListItem, splitListItem } from "prosemirror-schema-list";
import { splitBlockKeepMarks } from "prosemirror-commands";
import { inputRules } from 'prosemirror-inputrules';
import { NodeSelection, TextSelection } from 'prosemirror-state';

import { schema } from './Schema';

import { toggleList, toggleMarkType } from './Utils';
import { listInputRule } from './InputRules';

import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

export const fakeSelectionPluginKey = new PluginKey("fakeSelection");

const ZERO_WIDTH_SPACE = '\u200b';

function fakeSelectionPlugin() {
    return new Plugin({
        key: fakeSelectionPluginKey,
        state: {
            init: () => ({ fakeFrom: null, fakeTo: null }),
            apply(tr, value) {
                const meta = tr.getMeta(fakeSelectionPluginKey);
                if (meta && meta.fakeFrom != null && meta.fakeTo != null) {
                    return { fakeFrom: meta.fakeFrom, fakeTo: meta.fakeTo };
                }
                if (tr.docChanged || tr.selectionSet) {
                    return { fakeFrom: null, fakeTo: null };
                }
                return value;
            }
        },
        props: {
            decorations(state) {
                const { fakeFrom, fakeTo } = this.getState(state);
                if (fakeFrom != null && fakeTo != null && fakeFrom !== fakeTo) {
                    return DecorationSet.create(state.doc, [
                        Decoration.inline(fakeFrom, fakeTo, { class: "fake-selection" })
                    ]);
                }
                return null;
            }
        }
    });
}

function splitBlockKeepMarksWithClass(schema, defaultAttrs) {
    const { paragraph } = schema.nodes;

    return function (state, dispatch) {
        if (!dispatch) return true;

        const dispatchWrapper = tr => {
            // Get stored marks from the selection or $from
            const storedMarks = state.selection.storedMarks && state.selection.storedMarks.length
                ? state.selection.storedMarks
                : state.selection.$from.marks(); // Get marks from current selection or previous content

            const $pos = tr.doc.resolve(tr.selection.from);
            const nodeStartPos = $pos.before();
            const node = tr.doc.nodeAt(nodeStartPos);

            if (!node || node.type !== paragraph) {
                dispatch(tr);
                return;
            }

            // Set the class on the new block (split block)
            tr = tr.setNodeMarkup(nodeStartPos, paragraph, {
                ...defaultAttrs
            });

            // Handle case when no content is after the cursor (insert zero-width space)
            const originalPos = state.selection.$from;
            const noContentAfterCursor = originalPos.parentOffset === originalPos.parent.content.size;
            const isAtStartOfLine = originalPos.parentOffset === 0;

            if (isAtStartOfLine) {
                const prevNodePos = state.selection.$from.before(1);
                const prevNode = tr.doc.nodeAt(prevNodePos);

                // If there's a previous paragraph node, insert ZWSP into it
                if (prevNode?.type === paragraph) {
                    const zwspNode = schema.text('\u200b', storedMarks); // Create ZWSP with marks
                    // Insert ZWSP at the end of the previous block
                    tr = tr.replaceWith(prevNodePos + 1, prevNodePos + prevNode.nodeSize - 1, zwspNode);

                    const newNodePos = $pos.after();

                    const newBlock = tr.doc.nodeAt(newNodePos);
                    if (newBlock && newBlock.type === paragraph) {
                        tr = tr.setSelection(TextSelection.create(tr.doc, newNodePos));
                    }
                }
            }
            if (noContentAfterCursor) {
                const zwspNode = schema.text('\u200b', storedMarks); // Insert a zero-width space with marks
                tr = tr.replaceWith(nodeStartPos + 1, nodeStartPos + node.nodeSize - 1, zwspNode);
                tr = tr.setSelection(TextSelection.create(tr.doc, nodeStartPos + 2)); // Move cursor after zwspNode
            } else {
                tr = tr.setStoredMarks(storedMarks);
            }
            // Dispatch the updated transaction
            dispatch(tr);
        };

        return splitBlockKeepMarks(state, dispatchWrapper);
    };
}

// function conditionalSmartEnter(schema) {
//     const { list_item } = schema.nodes;
//     return function (state, dispatch) {
//         const { $from } = state.selection;

//         if (!state.selection.empty) return false;

//         for (let i = $from.depth; i > 0; i--) {
//             const node = $from.node(i);
//             if (node.type === list_item) {
//                 console.log('here')
//                 return splitListItem(list_item)(state, dispatch);
//             }
//         }
//         const defaultAttrs = $from.parent.attrs
//         return splitBlockKeepMarksWithClass(schema, defaultAttrs)(state, dispatch);
//     };
// }

function isEffectivelyEmpty(node) {
    return (
        node.childCount === 1 &&
        node.firstChild.isText &&
        node.firstChild.text === "\u200b"
    ) || node.content.size === 0;
}


function conditionalSmartEnter(schema) {
    const { list_item } = schema.nodes;

    return function (state, dispatch) {
        const { selection } = state;
        if (!selection.empty) return false;

        const { $from } = selection;

        // ---- LIST HANDLING (hard stop here) ----
        for (let d = $from.depth; d > 0; d--) {
            const node = $from.node(d);

            if (node.type === list_item) {
                const paragraph = node.firstChild;

                const empty = !paragraph || isEffectivelyEmpty(paragraph);

                // Exit list on empty item
                if (empty) {
                    return liftListItem(list_item)(state, dispatch);
                }

                // Normal list split
                return splitListItem(list_item)(state, dispatch);
            }
        }

        // ---- NOT IN LIST → NORMAL BLOCK SPLIT ----
        const defaultAttrs = $from.parent.attrs;
        return splitBlockKeepMarksWithClass(schema, defaultAttrs)(
            state,
            dispatch
        );
    };
}


function deleteHtmlSpanBackspace(schema) {
    return keymap({
        'Backspace': (state, dispatch, view) => {
            const { $cursor } = state.selection;
            if (!$cursor) return false;

            const nodeBefore = $cursor.nodeBefore;

            if (nodeBefore?.type === schema.nodes.variable) {
                if (dispatch) {
                    const tr = state.tr.delete($cursor.pos - nodeBefore.nodeSize, $cursor.pos);
                    dispatch(tr);
                }
                return true;
            }
            return false;
        }
    });
}

function tabToSpaces(spaceCount = 2) {
    const spaces = ' '.repeat(spaceCount);

    return function (state, dispatch) {
        const { $from, $to } = state.selection;
        if (!state.selection.empty) return false; // Ignore non-cursor selections

        if (dispatch) {
            dispatch(state.tr.insertText(spaces, $from.pos, $to.pos));
        }

        return true;
    };
}

function shiftTabOutdent(spaceCount = 4) {
    return function (state, dispatch) {
        const { $from } = state.selection;
        const lineStart = $from.start($from.depth);
        const pos = $from.pos;

        // Get the content of the line
        const lineText = state.doc.textBetween(lineStart, pos, '\n', '\0');

        const match = lineText.match(/^ +/);
        if (match) {
            const leadingSpaces = match[0].length;
            const spacesToRemove = Math.min(spaceCount, leadingSpaces);

            if (dispatch && spacesToRemove > 0) {
                const tr = state.tr.delete(lineStart, lineStart + spacesToRemove);
                dispatch(tr);
                return true;
            }
        }

        return false;
    };
}

function clearLinkMarks(schema) {
    const variableNode = schema.nodes.variable;
    const linkMark = schema.marks.link;
    const underlineMark = schema.marks.underline;
    const textColor = schema.marks.textColor;
    const backgroundColor = schema.marks.backgroundColor;

    return new Plugin({
        props: {
            handleKeyDown(view, event) {
                const { state, dispatch } = view;
                const { selection } = state;

                if (!selection.empty) return false;

                const { $from } = selection;
                const nodeBefore = $from.nodeBefore;

                const nodeAfter = $from.nodeAfter;
                const tr = state.tr;

                const hasLink = nodeBefore?.marks.some(mark => mark.type === linkMark) || nodeAfter?.marks.some(mark => mark.type === linkMark);
                const hasVariable = nodeBefore?.marks.some(mark => mark.type === variableNode) || nodeAfter?.marks.some(mark => mark.type === variableNode);

                if (hasLink || hasVariable) {
                    const marks = nodeBefore?.marks || nodeAfter?.marks
                    const filteredMarks = marks.filter(mark =>
                        mark.type !== linkMark &&
                        mark.type !== underlineMark &&
                        mark.type !== textColor &&
                        mark.type !== backgroundColor
                    );
                    tr.setStoredMarks(filteredMarks);
                }
                dispatch(tr);
                return false;
            }
        }
    });
}

function imageUploadPlugin(schema, uploadImageFnRef) {
    return new Plugin({
        props: {
            handleDOMEvents: {
                drop(view, event) {
                    const uploadImageFn = uploadImageFnRef?.current ?? null

                    const hasFiles = event.dataTransfer?.files?.length > 0
                    if (!hasFiles) return false;

                    const files = Array.from(event.dataTransfer.files)
                    const images = files.filter(file => /image/i.test(file.type))
                    if (images.length === 0) return false;

                    event.preventDefault();

                    const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
                    if (!coordinates) return false;
                    const pos = coordinates.pos;

                    const MAX_INSERT_WIDTH = 600

                    const insertPlaceholderAtPos = (placeholderId, insertPos) => {
                        const placeholderType = schema.nodes.image_placeholder
                        if (!placeholderType) return
                        const placeholder = placeholderType.create({ id: placeholderId })
                        const tr = view.state.tr.insert(insertPos, placeholder)
                        view.dispatch(tr)
                    }

                    const replacePlaceholderWithImage = (placeholderId, src, naturalWidth, naturalHeight) => {
                        const { state, dispatch } = view
                        let placeholderPos = null

                        state.doc.descendants((node, nodePos) => {
                            if (
                                node.type === schema.nodes.image_placeholder &&
                                node.attrs.id === placeholderId
                            ) {
                                placeholderPos = nodePos
                                return false
                            }
                        })

                        if (placeholderPos == null) return

                        let displayWidth = null
                        let displayHeight = null

                        if (naturalWidth && naturalHeight) {
                            displayWidth = Math.min(naturalWidth, MAX_INSERT_WIDTH)
                            displayHeight = Math.round(displayWidth * (naturalHeight / naturalWidth))
                        }

                        const imageNode = schema.nodes.image.create({
                            src,
                            sizeMode: 'bestFit',
                            naturalWidth: naturalWidth || null,
                            naturalHeight: naturalHeight || null,
                            width: displayWidth,
                            height: displayHeight,
                        })

                        const tr = state.tr.replaceWith(placeholderPos, placeholderPos + 1, imageNode)
                        const posAfterImage = placeholderPos + imageNode.nodeSize
                        tr.insertText('\u200b', posAfterImage)
                        tr.setSelection(TextSelection.create(tr.doc, posAfterImage + 1))
                        dispatch(tr)
                    }

                    const removePlaceholder = (placeholderId) => {
                        const { state, dispatch } = view
                        let placeholderPos = null
                        state.doc.descendants((node, nodePos) => {
                            if (
                                node.type === schema.nodes.image_placeholder &&
                                node.attrs.id === placeholderId
                            ) {
                                placeholderPos = nodePos
                                return false
                            }
                        })
                        if (placeholderPos == null) return
                        dispatch(state.tr.delete(placeholderPos, placeholderPos + 1))
                    }

                    if (uploadImageFn) {
                        images.forEach(file => {
                            const placeholderId = crypto.randomUUID()
                            insertPlaceholderAtPos(placeholderId, pos)

                            uploadImageFn(file)
                                .then(result => {
                                    replacePlaceholderWithImage(
                                        placeholderId,
                                        result.url,
                                        result.naturalWidth,
                                        result.naturalHeight
                                    )
                                })
                                .catch(err => {
                                    console.error('Drop image upload failed', err)
                                    removePlaceholder(placeholderId)
                                })
                        })
                    } else {
                        images.forEach(file => {
                            const placeholderId = crypto.randomUUID()
                            insertPlaceholderAtPos(placeholderId, pos)

                            const localUrl = URL.createObjectURL(file)
                            const img = new window.Image()
                            img.onload = () => {
                                replacePlaceholderWithImage(placeholderId, localUrl, img.naturalWidth, img.naturalHeight)
                            }
                            img.onerror = () => removePlaceholder(placeholderId)
                            img.src = localUrl
                        })
                    }

                    return true
                },

                paste(view, event) {
                    const uploadImageFn = uploadImageFnRef?.current ?? null
                    console.log('[PASTE] handler fired | uploadImageFn:', uploadImageFn)
                    console.log('[PASTE] items:', Array.from(event.clipboardData?.items || []).map(i => i.type))

                    const items = event.clipboardData?.items
                    if (!items) return false

                    const imageItems = Array.from(items).filter(item => item.type.startsWith('image/'))
                    if (imageItems.length === 0) return false

                    event.preventDefault()

                    imageItems.forEach(item => {
                        const file = item.getAsFile()
                        if (!file) return

                        const placeholderId = crypto.randomUUID()
                        const placeholderType = schema.nodes.image_placeholder
                        if (!placeholderType) return
                        const placeholder = placeholderType.create({ id: placeholderId })
                        const tr = view.state.tr.replaceSelectionWith(placeholder)
                        view.dispatch(tr)

                        if (uploadImageFn) {
                            uploadImageFn(file)
                                .then(result => {
                                    const { state, dispatch } = view
                                    let placeholderPos = null

                                    state.doc.descendants((node, pos) => {
                                        if (
                                            node.type === schema.nodes.image_placeholder &&
                                            node.attrs.id === placeholderId
                                        ) {
                                            placeholderPos = pos
                                            return false
                                        }
                                    })

                                    if (placeholderPos == null) return

                                    const MAX_INSERT_WIDTH = 600
                                    let displayWidth = null
                                    let displayHeight = null

                                    if (result.naturalWidth && result.naturalHeight) {
                                        displayWidth = Math.min(result.naturalWidth, MAX_INSERT_WIDTH)
                                        displayHeight = Math.round(displayWidth * (result.naturalHeight / result.naturalWidth))
                                    }

                                    const imageNode = schema.nodes.image.create({
                                        src: result.url,
                                        sizeMode: 'bestFit',
                                        naturalWidth: result.naturalWidth || null,
                                        naturalHeight: result.naturalHeight || null,
                                        width: displayWidth,
                                        height: displayHeight,
                                    })

                                    const replaceTr = state.tr.replaceWith(placeholderPos, placeholderPos + 1, imageNode)
                                    const posAfterImage = placeholderPos + imageNode.nodeSize
                                    replaceTr.insertText('\u200b', posAfterImage)
                                    replaceTr.setSelection(TextSelection.create(replaceTr.doc, posAfterImage + 1))
                                    dispatch(replaceTr)
                                })
                                .catch(err => {
                                    console.error('Paste image upload failed', err)
                                    const { state, dispatch } = view
                                    let placeholderPos = null
                                    state.doc.descendants((node, pos) => {
                                        if (
                                            node.type === schema.nodes.image_placeholder &&
                                            node.attrs.id === placeholderId
                                        ) {
                                            placeholderPos = pos
                                            return false
                                        }
                                    })
                                    if (placeholderPos == null) return
                                    dispatch(state.tr.delete(placeholderPos, placeholderPos + 1))
                                })
                        } else {
                            const localUrl = URL.createObjectURL(file)
                            const imgEl = new window.Image()
                            imgEl.onload = () => {
                                // reuse same replacePlaceholder logic inline
                                const { state, dispatch } = view
                                let placeholderPos = null
                                state.doc.descendants((node, pos) => {
                                    if (node.type === schema.nodes.image_placeholder && node.attrs.id === placeholderId) {
                                        placeholderPos = pos
                                        return false
                                    }
                                })
                                if (placeholderPos == null) return
                                const imageNode = schema.nodes.image.create({
                                    src: localUrl,
                                    sizeMode: 'bestFit',
                                    naturalWidth: imgEl.naturalWidth || null,
                                    naturalHeight: imgEl.naturalHeight || null,
                                    width: imgEl.naturalWidth ? Math.min(imgEl.naturalWidth, 600) : null,
                                    height: null,
                                })
                                const tr = state.tr.replaceWith(placeholderPos, placeholderPos + 1, imageNode)
                                const posAfterImage = placeholderPos + imageNode.nodeSize
                                tr.insertText('\u200b', posAfterImage)
                                tr.setSelection(TextSelection.create(tr.doc, posAfterImage + 1))
                                dispatch(tr)
                            }
                            imgEl.onerror = () => {
                                const { state, dispatch } = view
                                let placeholderPos = null
                                state.doc.descendants((node, pos) => {
                                    if (node.type === schema.nodes.image_placeholder && node.attrs.id === placeholderId) {
                                        placeholderPos = pos
                                        return false
                                    }
                                })
                                if (placeholderPos != null) dispatch(state.tr.delete(placeholderPos, placeholderPos + 1))
                            }
                            imgEl.src = localUrl
                        }
                    })

                    return true
                }
            }
        }
    });
}

function customPlaceholder(placeholderText) {
    return new Plugin({
        props: {
            decorations(state) {
                const { doc, selection } = state;
                const { $from } = selection;
                const firstNode = doc.firstChild;
                if (!firstNode || !firstNode.isTextblock) return null;

                const isInFirstNode = $from.pos >= 0 && $from.pos <= firstNode.nodeSize;
                const text = firstNode.textContent.replace(/\u200b/g, '').trim();
                if (text.length > 0 || !isInFirstNode) return null;

                const deco = Decoration.node(
                    0,
                    firstNode.nodeSize,
                    {
                        class: 'placeholder',
                        'data-placeholder': placeholderText,
                    }
                );
                return DecorationSet.create(doc, [deco]);
            }
        }
    });
}

const zeroWidthSpacePlugin = new Plugin({
    appendTransaction(transactions, oldState, newState) {
        const docChanged = transactions.some(tr => tr.docChanged);
        if (!docChanged) return;

        const { doc, tr } = newState;
        let transaction = null;

        doc.forEach((node, offset) => {
            if (!node.isTextblock) return;

            const text = node.textContent;
            if (!text.startsWith(ZERO_WIDTH_SPACE) || text.length <= 1) return;

            // Do not assume ZWSP is at offset+1 — an image or other inline
            // node may precede it in the paragraph. Find its actual position.
            let zwsActualPos = null;
            node.forEach((child, childOffset) => {
                if (zwsActualPos !== null) return;
                if (child.isText && child.text.startsWith(ZERO_WIDTH_SPACE)) {
                    zwsActualPos = offset + 1 + childOffset;
                }
            });

            if (zwsActualPos === null) return;

            if (!transaction) transaction = tr;
            transaction = transaction.delete(zwsActualPos, zwsActualPos + 1);
        });

        // CASE 2: Re-insert ZWS if editor empty or visually empty
        const contentText = doc.textContent.replaceAll(ZERO_WIDTH_SPACE, '').trim();
        if (!contentText) {
            const firstNode = doc.firstChild;
            if (firstNode && firstNode.isTextblock && firstNode.content.size === 0) {
                if (!transaction) transaction = tr;
                transaction = transaction.insertText(ZERO_WIDTH_SPACE, 1);
            }
        }
        return transaction;
    },
});

function removeZwsNodeOnDelete(schema) {
    return keymap({
        Backspace: (state, dispatch) => {
            const { $from, empty } = state.selection;
            if (!empty) return false;

            const node = $from.parent;
            const atEnd = $from.parentOffset === node.content.size;
            if (node.isTextblock && $from.depth > 0) {
                const depth = $from.depth;
                const startPos = $from.before(depth);
                const endPos = $from.after(depth);

                if (node.textContent === ZERO_WIDTH_SPACE && atEnd) {
                    if (dispatch) {
                        const depth = $from.depth;
                        const startPos = $from.before(depth);
                        const endPos = $from.after(depth);
                        let tr = state.tr.replaceRangeWith(startPos, endPos, node);

                        const resolvedPos = tr.doc.resolve(startPos + node.nodeSize);
                        tr = tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));

                        if (node.firstChild) {
                            tr = tr.setStoredMarks(node.firstChild.marks);
                        }

                        dispatch(tr.scrollIntoView());
                    }
                } else {
                    if (node.textContent.length === 0 && atEnd) {
                        if (dispatch) {
                            const depth = $from.depth;
                            const startPos = $from.before(depth);
                            const endPos = $from.after(depth);
                            let tr = state.tr.replaceRangeWith(startPos, endPos, node);

                            const resolvedPos = tr.doc.resolve(startPos + node.nodeSize);
                            tr = tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));

                            if (node.firstChild) {
                                tr = tr.setStoredMarks(node.firstChild.marks);
                            }
                            dispatch(tr.scrollIntoView());
                        }
                    }
                }
            }
            return false;
        },
    });
}

function restoreInitialDocPlugin({ schema, defaultTag = 'h2', createInitialDocWithStyles }) {
    let currentNodeTag = defaultTag
    let storedMarks = [];

    return new Plugin({
        appendTransaction(transactions, oldState, newState) {
            // Only respond to transactions that changed the doc
            const docChanged = transactions.some(tr => tr.docChanged);
            if (!docChanged) return null;

            const { doc, selection } = newState;

            const { from, to, $from } = selection;

            const mark = $from.marks() || [];
            if (mark.length > 0) {
                storedMarks = [...mark]
            }

            newState.doc.nodesBetween(from, to, (node) => {
                const className = node.attrs.class;
                const tagMap = {
                    heading_1: 'h1',
                    heading_2: 'h2',
                    heading_3: 'h3',
                    heading_4: 'h4',
                    heading_5: 'h5',
                    heading_6: 'h6',
                    paragraph: 'paragraph',
                };
                if (className) {
                    currentNodeTag = tagMap[className]
                }

                let marks = [...node.marks]
                marks.forEach(mark => {
                    const name = mark.type.name
                    storedMarks = storedMarks.filter(existingMark => existingMark.type.name !== name);
                    storedMarks.push(mark);
                });
            })

            const isDocEmptyOrVisuallyMinimal = () => {
                if (!doc || doc.childCount === 0) return true;

                if (doc.childCount === 1 && doc.firstChild.isTextblock) {
                    // If block contains any non-text node (image, variable etc.) it is not empty
                    let hasNonTextNode = false;
                    doc.firstChild.forEach(node => {
                        if (!node.isText) hasNonTextNode = true;
                    });
                    if (hasNonTextNode) return false;

                    const text = doc.firstChild.textContent.replace(/\u200b/g, '');
                    const hasMarks = doc.firstChild.firstChild?.marks?.length > 0;
                    return text.length <= 1 && !hasMarks;
                }

                return false;
            };

            if (!isDocEmptyOrVisuallyMinimal()) return null;

            // Build initial doc
            const initialDoc = createInitialDocWithStyles(schema, currentNodeTag, storedMarks);
            const block = initialDoc.firstChild;
            const nodeType = block.type;
            const nodeAttrs = block.attrs;
            const marks = block.firstChild?.marks || [];

            const textNode = schema.text(ZERO_WIDTH_SPACE, marks);
            const rebuiltBlock = nodeType.create(nodeAttrs, [textNode]);
            const rebuiltDoc = schema.nodes.doc.create(null, [rebuiltBlock]);

            const tr = newState.tr.replaceWith(0, doc.content.size, rebuiltDoc.content);
            const pos = Math.min(tr.doc.content.size - 1, 2);
            tr.setSelection(newState.selection.constructor.near(tr.doc.resolve(pos)));

            return tr;
        }
    });
}

export const mentionPlugin = (mentionData, mentionComponent) => {
    let mentionPopup = null;
    let active = false;
    let triggerPos = null;

    return new Plugin({
        props: {
            handleTextInput(view, from, to, text) {
                if (text === "@") {
                    triggerPos = from;
                    active = true;
                    updatePopup(view);
                    return false;
                }
                if (active) {
                    updatePopup(view);
                }
                return false;
            },

            handleDOMEvents: {
                keydown(view, event) {
                    if (event.key === "@") {
                        // Open popup *after* @ is inserted:
                        setTimeout(() => openMentionPopup(view), 0);
                        return false; // allow default insertion of "@"
                    }
                    return false; // never block other keys!
                }
            },

            handleClick() {
                // close popup if user clicks away
                closePopup();
                return false;
            },

            handleDOMEvents: {
                blur() {
                    closePopup();
                    return false;
                },
            },
        },
    });

    function openMentionPopup(view) {
        const { state } = view;
        const { selection } = state;
        const cursorPos = selection.$from.pos;

        const domCoords = view.coordsAtPos(cursorPos);
        const position = {
            top: domCoords.top + window.scrollY + 20, // adjust for visual offset
            left: domCoords.left + window.scrollX,
        };

        // Destroy previous popup if needed
        if (mentionPopup?.destroy) mentionPopup.destroy();

        mentionPopup = mentionComponent({
            position,
            mentions: mentionData,
            onSelect: (mention) => {
                insertMention(view, mention);
            },
        });
    }

    function updatePopup(view) {
        const { state } = view;
        const { doc, selection } = state;

        if (!triggerPos) return closePopup();

        const currentPos = selection.to;

        if (currentPos < triggerPos) {
            return closePopup();
        }

        const textBetween = doc.textBetween(triggerPos, currentPos, "\0", "\0");
        console.log('textBetween:', textBetween);

        // if (!textBetween.startsWith("@")) {
        //     return closePopup();
        // }


        const query = textBetween.length > 1 ? textBetween.slice(1) : '';
        console.log('query:', query);

        const coords = view.coordsAtPos(currentPos);

        const position = {
            top: coords.top + window.scrollY + 24,
            left: coords.left + window.scrollX,
        };

        if (mentionPopup && mentionPopup.update) {
            mentionPopup.update({ position, query, mentions: mentionData, view });
        } else {
            mentionPopup = mentionComponent({
                position,
                query,
                mentions: mentionData,
                onSelect: (mention) => insertMention(view, mention),
                view,
            });
        }
    }

    function insertMention(view, mention) {
        const { state, dispatch } = view;

        const from = triggerPos;
        const to = state.selection.from;

        const mentionNode = state.schema.nodes.mention.create({ name: mention });

        const tr = state.tr
            .replaceWith(from, to, mentionNode)
            .scrollIntoView();

        dispatch(tr);
        view.focus();

        closePopup();
    }

    function closePopup() {
        if (mentionPopup?.destroy) {
            mentionPopup.destroy();
        }
        mentionPopup = null;
        active = false;
        triggerPos = null;
    }
};

function imageArrowKeyPlugin(schema) {
    let arrowKeyPressed = false

    return new Plugin({
        props: {
            handleKeyDown(view, event) {
                arrowKeyPressed = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
                return false
            }
        },
        appendTransaction(transactions, oldState, newState) {
            if (!arrowKeyPressed) {
                return null
            }
            arrowKeyPressed = false

            const { selection } = newState
            if (!(selection instanceof NodeSelection)) return null
            if (selection.node.type !== schema.nodes.image) return null

            // Arrow key landed on image node — move cursor past it instead
            const posAfter = selection.from + selection.node.nodeSize
            const $pos = newState.doc.resolve(Math.min(posAfter, newState.doc.content.size))
            return newState.tr.setSelection(TextSelection.near($pos))
        }
    })
}

export const plugins = (pluginsConfig) => {

    const { enableHistory = false, placeholder, startingTag, imageUploadfn, defaultStyles = null, createInitialDocWithStyles } = pluginsConfig;

    const plugin = [
        customPlaceholder(placeholder),
        inputRules({ rules: [listInputRule(schema.nodes.ordered_list, schema.nodes.bullet_list)] }),
        deleteHtmlSpanBackspace(schema),
        keymap({
            'Mod-u': (state, dispatch) => toggleMarkType('underline')(state, dispatch),
            'Mod-b': (state, dispatch) => toggleMarkType('strong')(state, dispatch),
            'Mod-i': (state, dispatch) => toggleMarkType('em')(state, dispatch),
            'Enter': conditionalSmartEnter(schema),
            "Mod-Shift-9": (state, dispatch) => toggleList(schema.nodes.bullet_list)(state, dispatch),
            "Mod-Shift-0": (state, dispatch) => toggleList(schema.nodes.ordered_list)(state, dispatch),
            'Tab': tabToSpaces(4),
            'Shift-Tab': shiftTabOutdent(4),

        }),
        keymap(baseKeymap),
        fakeSelectionPlugin(),
        clearLinkMarks(schema),
        imageUploadPlugin(schema, imageUploadfn),
        imageArrowKeyPlugin(schema),
        zeroWidthSpacePlugin,
        removeZwsNodeOnDelete(schema),
    ];

    if (defaultStyles) {
        plugin.push(
            restoreInitialDocPlugin({
                schema,
                defaultTag: startingTag,
                createInitialDocWithStyles
            })
        )
    }
    if (enableHistory) {
        plugin.push(
            history(),
            keymap({
                'Mod-z': undo,
                'Mod-y': redo,
                'Mod-Shift-z': redo,
            })
        );
    }
    return plugin;
};
