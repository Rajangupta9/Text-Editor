import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { DOMSerializer, Node as ProseMirrorNode } from 'prosemirror-model';
import { TextSelection } from 'prosemirror-state';

//css
import 'prosemirror-view/style/prosemirror.css';
import './styling/main.css'

//custom function
import { schema } from './utils/Schema';
import { mentionPlugin, plugins } from './utils/Plugins';

//context
import { useProseContext } from './ProseContext';
import { selectAll } from 'prosemirror-commands';
import MentionDropdown from './components/MentionDropdown';
import { DOMParser as ProseMirrorDOMParser } from 'prosemirror-model';
import VariableNodeView from './utils/VariableNodeView';
import ImageNodeView from './utils/ImageNodeView';
import ImagePlaceholderNodeView from './utils/ImagePlaceholderNodeView';

const ProseMirrorEditor = ({
    action = false,
    reRender,
    autoFocus,
    autoSelect,
    enableHistory = true,
    startingTag = 'p',
    placeholder,
    initialData,
    style,
    onChange = () => { },
    setClearTextFn = () => { },
    setInnerHtml = () => { },
    setAction = () => { },
    setText = () => { },
    className,
    imageUploadfn = null,
    MentionComponent = null,
    mentionList = []

}) => {
    const editorRef = useRef();
    const viewRef = useRef();

    const [hasFirstClick, setHasFirstClick] = useState(false);
    const [dropdownProps, setDropdownProps] = useState(null);
    const { setEditorView, updateEditorState, defaultStyles, setDefaultTag } = useProseContext();

    const focusAtEnd = (view) => {
        const { state } = view;
        const { doc } = state;

        let lastPos = 0;
        let containsZeroWidthSpace = false;


        doc.descendants((node, pos) => {
            if (node.isTextblock) {

                if (node.textContent.includes('\u200b')) {
                    containsZeroWidthSpace = true;
                }
                // lastPos = pos + node.content.size + 1; // End of this textblock
            }
        });

        if (containsZeroWidthSpace) {
            doc.descendants((node, pos) => {
                if (node.isTextblock) {
                    lastPos = pos + node.content.size + 1; // End of this textblock
                }
            });
            const tr = state.tr.setSelection(TextSelection.create(doc, lastPos)).scrollIntoView();
            view.dispatch(tr);
        }
        view.focus();


        // const tr = state.tr.setSelection(TextSelection.create(doc, lastPos)).scrollIntoView();
        // view.dispatch(tr);
        // view.focus();
    };

    function injectBlockStylesToDOM(defaultStyles) {

        let cssOutput = '';
        for (const key in defaultStyles) {
            if (!defaultStyles.hasOwnProperty(key)) continue;
            const className = key;
            const style = defaultStyles[key];
            const fontSize = `${style.fontSize || 16}px`;
            cssOutput += `.${className} {font-size: ${fontSize};}`;
        }

        // Create and append the style tag
        const styleTag = document.createElement('style');
        styleTag.type = 'text/css';
        styleTag.setAttribute('data-generated', 'prosemirror-block-styles');
        styleTag.innerHTML = cssOutput;
        document.head.appendChild(styleTag);
    }

    function createInitialDocWithStyles(schema, defaultTag = 'h2', newMarks) {
        const { paragraph, doc } = schema.nodes;
        let nodeType = paragraph;
        let nodeAttrs = { class: '' };
        let styleKey = 'paragraph';

        const match = defaultTag?.match(/^h([1-6])$/i);
        if (match) {
            styleKey = `heading_${Number(match[1])}`;
            nodeAttrs.class = `heading_${match[1]}`;
        } else {
            nodeAttrs.class = 'paragraph';
        }

        const style = defaultStyles?.[styleKey] || {};
        let marks = getMarksFromStyle(style) || [];

        if (newMarks) {
            newMarks.forEach(newMark => {
                const name = newMark.type.name;
                marks = marks.filter(existingMark => existingMark.type.name !== name);
                marks.push(newMark);
            });
        }

        const placeholderChar = '\u200b';
        const emptyTextNode = schema.text(placeholderChar, marks);
        const blockNode = nodeType.create(nodeAttrs, [emptyTextNode]);
        return doc.create(null, [blockNode]);
    }

    const getMarksFromStyle = (style) => {
        const marks = [];

        if (style.fontSize && schema.marks.fontSize) {
            marks.push(schema.marks.fontSize.create({ size: style.fontSize }));
        }

        if (style.fontFamily && schema.marks.fontFamily) {
            marks.push(schema.marks.fontFamily.create({ fontFamily: style.fontFamily }));
        }

        if (style.letterSpacing && schema.marks.letterSpacing) {
            marks.push(schema.marks.letterSpacing.create({ spacing: style.letterSpacing }));
        }

        if (style.bold && schema.marks.strong) {
            marks.push(schema.marks.strong.create());
        }

        if (style.italic && schema.marks.em) {
            marks.push(schema.marks.em.create());
        }

        if (style.underline && schema.marks.underline) {
            marks.push(schema.marks.underline.create());
        }

        return marks;
    };

    const imageUploadFnRef = useRef(imageUploadfn)
    useEffect(() => {
        imageUploadFnRef.current = imageUploadfn
    }, [imageUploadfn])

    const pluginsConfig = {
        enableHistory: enableHistory,
        placeholder: placeholder,
        startingTag: startingTag,
        imageUploadfn: imageUploadFnRef,
        defaultStyles: defaultStyles,
        createInitialDocWithStyles: createInitialDocWithStyles
    }

    const initialDoc = useMemo(() => {
        return initialData
            ? schema.nodeFromJSON(initialData)
            : createInitialDocWithStyles(schema, startingTag);
    }, [initialData, startingTag, defaultStyles]);


    useEffect(() => {

        setDefaultTag(startingTag);

        let state = EditorState.create({
            schema,
            doc: initialDoc,
            plugins: [...plugins(pluginsConfig), mentionPlugin(mentionList, (props) => setDropdownProps(props)),],
        });

        const view = new EditorView(editorRef.current, {
            state,
            nodeViews: {
                variable: VariableNodeView,
                image: ImageNodeView,
                image_placeholder: ImagePlaceholderNodeView,
            },
            dispatchTransaction(transaction) {
                const newState = view.state.apply(transaction);
                view.updateState(newState);
                updateEditorState(newState);

                if (transaction.docChanged) {
                    const html = getHTMLFromState(newState);
                    debouncedOnChange({
                        json: newState.doc.toJSON(),
                        html,
                    });
                }

            },

            handleDOMEvents: {
                focus: () => {
                    setEditorView(viewRef);
                },
                mousedown: (view, event) => {
                    if (event.ctrlKey || event.metaKey) {
                        event.preventDefault();
                        return true;
                    }
                    return false;
                },
            }
        });

        viewRef.current = view;
        if (autoFocus) {
            focusAtEnd(view);
            // view.focus();
        }

        const pmContent = editorRef.current.querySelector('.ProseMirror');
        if (pmContent) {
            pmContent.style.outline = 'none';
            pmContent.style.height = 'inherit';
            pmContent.style.maxHeight = 'inherit'
            pmContent.style.minHeight = 'inherit'
        }

        // cursor at start
        function insertHtml(html) {
            const parser = ProseMirrorDOMParser.fromSchema(schema);
            const wrapper = document.createElement('div');
            wrapper.innerHTML = html;

            // IMPORTANT: parse children, not wrapper
            const slice = parser.parseSlice(wrapper, { preserveWhitespace: true });

            const { state, dispatch } = view;
            const { from, to } = state.selection;

            let tr = state.tr.replaceRange(from, to, slice);

            // Cursor to start of inserted content
            tr = tr.setSelection(
                TextSelection.near(tr.doc.resolve(from))
            );

            dispatch(tr);
            view.focus();
        }

        const insertTextAtCursor = (text) => {
            const view = viewRef.current;
            if (!view) return;

            const { state, dispatch } = view;
            const { from, to } = state.selection;
            const tr = state.tr.insertText(text, from, to).scrollIntoView();
            dispatch(tr);
            view.focus();
        };

        const clearText = () => {
            const view = viewRef.current;
            if (!view) return;

            const { state, dispatch } = view;
            const { schema } = state;

            const placeholderChar = '\u200b';
            const styleKey = startingTag.match(/^h[1-6]$/) ? `heading_${startingTag[1]}` : 'paragraph';
            const style = defaultStyles?.[styleKey] || {};
            const marks = getMarksFromStyle(style) || [];

            // Create a fresh block node with placeholder
            const blockType = startingTag.match(/^h[1-6]$/) ? schema.nodes.heading : schema.nodes.paragraph;
            const attrs = { class: styleKey };
            const newBlock = blockType.create(attrs, schema.text(placeholderChar, marks));
            const newDoc = schema.nodes.doc.create(null, [newBlock]);

            const tr = state.tr.replaceWith(0, state.doc.content.size, newDoc.content);
            dispatch(tr.scrollIntoView());
            view.focus();
        };


        if (typeof setText === 'function') {
            setText(() => insertTextAtCursor);
        }

        if (typeof setClearTextFn === 'function') {
            setClearTextFn(() => clearText);
        }

        if (typeof setInnerHtml === 'function') {
            setInnerHtml(() => insertHtml)
        }

        injectBlockStylesToDOM(defaultStyles);
        return () => {
            setAction(false);
            setText(() => { })
            view.destroy();
        };

    }, []);

    useEffect(() => {
        const view = viewRef.current;
        if (!view) return;
        let newState
        if (initialData) {
            const currentJSON = view.state.doc.toJSON();
            const isSame = JSON.stringify(currentJSON) === JSON.stringify(initialData);

            if (isSame) return;

            newState = EditorState.create({
                doc: schema.nodeFromJSON(initialData),
                schema,
                plugins: plugins(pluginsConfig),
            });

            view.updateState(newState);
            updateEditorState(newState);

            const { doc } = newState;
            const lastNode = doc.lastChild;

            if (lastNode && lastNode.isTextblock) {
                const lastNodeEnd = doc.content.size - 1;
                const endSelection = TextSelection.create(doc, lastNodeEnd);
                const tr = newState.tr.setSelection(endSelection).scrollIntoView();
                view.dispatch(tr);
            }

        }
        requestAnimationFrame(() => {
            if (autoFocus) {
                // focusAtEnd(view);
            }
        });
    }, [reRender]);

    useEffect(() => {
        if (viewRef.current) {
            const view = viewRef.current;
            if (autoFocus) {
                // view.focus()
                focusAtEnd(view)
            }
        }
    }, [autoFocus])

    const getHTMLFromState = (state) => {
        const serializer = DOMSerializer.fromSchema(schema);
        const fragment = serializer.serializeFragment(state.doc.content);
        const div = document.createElement('div');
        div.appendChild(fragment);

        div.querySelectorAll('p').forEach(p => {
            const content = p.textContent.trim();
            if (content === '\u200b') {
                p.innerHTML = '<br class="ProseMirror-trailingBreak">';
            }
            else if (p.childNodes.length === 0) {
                p.appendChild(document.createElement('br'));
            }
        });

        return div.innerHTML;
    };

    const debounce = (func, delay) => {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => func(...args), delay);
        };
    };

    const debouncedOnChange = debounce(onChange, 300);

    return (
        <>
            <div
                ref={editorRef}
                className={className}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (!e.ctrlKey && action) {
                        setAction(false);
                    }
                }}
                style={style}

                onClick={() => {
                    const view = viewRef.current;

                    if (view) {
                        view.focus();

                        if (!hasFirstClick && initialData && autoSelect) {
                            const { state, dispatch } = view;
                            const { doc, selection } = state;

                            if (selection.empty) {
                                const isAllSelected = selection.from === 0 && selection.to === doc.content.size;

                                if (!isAllSelected) {
                                    let firstTextNodePos = -1;
                                    doc.descendants((node, pos) => {
                                        if (node.isText) {
                                            firstTextNodePos = pos;
                                            return false;
                                        }
                                    });

                                    if (firstTextNodePos !== -1) {
                                        const firstTextNode = doc.nodeAt(firstTextNodePos);
                                        const endPos = firstTextNodePos + firstTextNode.nodeSize;
                                        const newSelection = TextSelection.create(doc, firstTextNodePos, endPos);
                                        dispatch(state.tr.setSelection(newSelection));
                                    } else {

                                        const firstBlockPos = doc.content.findIndex(0, node => node.isBlock);

                                        if (firstBlockPos !== -1) {
                                            const firstBlockNode = doc.nodeAt(firstBlockPos);
                                            const firstBlockEndPos = firstBlockPos + firstBlockNode.nodeSize;
                                            const newSelection = TextSelection.create(doc, firstBlockPos, firstBlockEndPos);
                                            dispatch(state.tr.setSelection(newSelection));
                                        }
                                    }
                                }
                            }

                            setHasFirstClick(true);
                        }
                    }
                }}
                onBlur={() => setHasFirstClick(false)}
            />
            {dropdownProps && (
                MentionComponent ?
                    <MentionComponent {...dropdownProps} onClose={() => setDropdownProps(null)} />
                    :
                    <MentionDropdown
                        position={dropdownProps.position}
                        mentions={dropdownProps.mentions}
                        onSelect={dropdownProps.onSelect}
                        query={dropdownProps.query}
                    />
            )}
        </>
    );
};

export default ProseMirrorEditor;