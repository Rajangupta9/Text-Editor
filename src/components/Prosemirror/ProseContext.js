import React, { createContext, useContext, useState } from 'react';

const ProseContext = createContext();

const ProseProvider = ({
    children,
    defaultStyles = {
        heading_1: {
            fontFamily: 'Arial',
            fontSize: 46,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.5',
            letterSpacing: '1px',
        },
        heading_2: {
            fontFamily: 'Arial',
            fontSize: 38,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.4',
            letterSpacing: '1px',
        },
        heading_3: {
            fontFamily: 'Arial',
            fontSize: 28,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.4',
            letterSpacing: '1px',
        },
        heading_4: {
            fontFamily: 'Arial',
            fontSize: 24,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.4',
            letterSpacing: '1px',
        },
        heading_5: {
            fontFamily: 'Arial',
            fontSize: 18,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.4',
            letterSpacing: '1px',
        },
        heading_6: {
            fontFamily: 'Arial',
            fontSize: 16,
            bold: true,
            italic: false,
            underline: false,
            lineHeight: '1.4',
            letterSpacing: '1px',
        },
        paragraph: {
            fontFamily: 'Arial',
            fontSize: 15,
            bold: false,
            italic: false,
            underline: false,
            lineHeight: '1.6',
            letterSpacing: '0px',
        }
    },
    editorView,
    setEditorView
}) => {

    // const [editorView, setEditorView] = useState(null)
    const [defaultTag, setDefaultTag] = useState(null);

    const [editorState, setEditorState] = useState({
        isBold: false,
        isItalic: false,
        isUnderline: false,
        isStrike: false,
        isSubscript: false,
        isSuperscript: false,
        getLink: '',
        getTypography: '',
        getFontfamily: '',
        getFontsize: '',
        getTextAlignment: 'left',
        getListStyle: '',
        getLineHeight: 0,
        getLetterSpacing: 0,
        getColor: '',
        getBackgroundColor: '',
    });


    const resetEditorState = () => {
        setEditorState({
            isBold: false,
            isItalic: false,
            isUnderline: false,
            isStrike: false,
            isSubscript: false,
            isSuperscript: false,
            getLink: '',
            getTypography: '',
            getFontfamily: '',
            getFontsize: '',
            getTextAlignment: 'left',
            getListStyle: '',
            getLineHeight: 0,
            getLetterSpacing: 0,
            getColor: '',
            getBackgroundColor: '',
        })
    }

    const updateEditorState = (state) => {
        const { selection, schema, doc } = state;
        const { from, $from, to, empty } = selection;

        const marksToCheck = {
            isBold: schema.marks.strong,
            isItalic: schema.marks.em,
            isUnderline: schema.marks.underline,
            isStrike: schema.marks.strikethrough,
            isSubscript: schema.marks.subscript,
            isSuperscript: schema.marks.superscript,
            fontSize: schema.marks.fontSize,
            fontFamily: schema.marks.fontFamily,
            letterSpacing: schema.marks.letterSpacing,
            lineHeight: schema.marks.lineHeight,
            link: schema.marks.link,
            textColor: schema.marks.textColor,
            backgroundColor: schema.marks.backgroundColor,
        };

        const newState = {
            isBold: false,
            isItalic: false,
            isUnderline: false,
            isStrike: false,
            isSubscript: false,
            isSuperscript: false,
            getLink: '',
            getTypography: '',
            getFontsize: '',
            getFontfamily: '',
            getTextAlignment: 'left',
            getListStyle: '',
            getLineHeight: '',
            getLetterSpacing: '',
            getColor: '',
            getBackgroundColor: '',
        };


        const checkNode = (node) => {
            if (node.type.name === 'heading' || node.type.name === 'paragraph') {
                newState.getTypography = node.attrs.level || 'paragraph';
            }

            if (node.type.name === 'bullet_list') {
                newState.getListStyle = 'bullet';
            } else if (node.type.name === 'ordered_list') {
                newState.getListStyle = 'ordered';
            }

            if (node.attrs?.textAlign) {
                newState.getTextAlignment = node.attrs.textAlign;
            }

            if (node.attrs?.lineHeight) {
                newState.getLineHeight = node.attrs.lineHeight;
            }

            if (node.attrs?.letterSpacing) {
                newState.getLetterSpacing = node.attrs.letterSpacing;
            }

            if (node.attrs?.fontFamily) {
                newState.getFontfamily = node.attrs.fontFamily;
            }
        };

        const checkMarks = (marks) => {
            for (const mark of marks) {
                switch (mark.type) {
                    case marksToCheck.isBold:
                        newState.isBold = true;
                        break;
                    case marksToCheck.isItalic:
                        newState.isItalic = true;
                        break;
                    case marksToCheck.isUnderline:
                        newState.isUnderline = true;
                        break;
                    case marksToCheck.isStrike:
                        newState.isStrike = true;
                        break;
                    case marksToCheck.isSubscript:
                        newState.isSubscript = true;
                        break;
                    case marksToCheck.isSuperscript:
                        newState.isSuperscript = true;
                        break;
                    case marksToCheck.fontSize:
                        newState.getFontsize = mark.attrs.size;
                        break;
                    case marksToCheck.fontFamily:
                        newState.getFontfamily = mark.attrs.fontFamily;
                        break;
                    case marksToCheck.letterSpacing:
                        newState.getLetterSpacing = mark.attrs.spacing;
                        break;
                    case marksToCheck.lineHeight:
                        newState.getLineHeight = mark.attrs.height;
                        break;
                    case marksToCheck.link:
                        newState.getLink = mark.attrs.href;
                        break;
                    case marksToCheck.textColor:
                        newState.getColor = mark.attrs.color;
                        break;
                    case marksToCheck.backgroundColor:
                        newState.getBackgroundColor = mark.attrs.background;
                        break;
                    default:
                        break;
                }
            }
        };


        if (empty) {
            const marks = state.storedMarks || $from.marks();
            checkMarks(marks);
            checkNode($from.node($from.depth));
        } else {
            doc.nodesBetween(from, to, (node) => {
                if (node.isText && node.marks.length) {
                    checkMarks(node.marks);
                }
                checkNode(node);
            });
        }

        setEditorState(prev => ({
            ...prev,
            ...newState,
        }));
    };

    const values = {
        editorState,
        updateEditorState,
        editorView,
        setEditorView,
        defaultStyles,
        resetEditorState,
        defaultTag,
        setDefaultTag
    };

    return (
        <ProseContext.Provider value={values}>
            {children}
        </ProseContext.Provider>
    );
};

const useProseContext = () => {
    const context = useContext(ProseContext);
    if (!context) {
        throw new Error('useProseContext must be used within a ProseProvider');
    }
    return context;
};

export { ProseProvider, useProseContext };
