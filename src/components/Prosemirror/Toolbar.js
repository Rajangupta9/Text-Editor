// import React, { useEffect, useRef, useState } from 'react';
// // import { toggleMark } from 'prosemirror-commands';

// import { applyCase, resetAllStyling, toggleMarkType } from './utils/Utils';
// import { useProseContext } from './ProseContext';

// import { Divider } from '@mui/material';
// import { FormatBold, FormatItalic, StrikethroughS, FormatUnderlined, Subscript, Superscript, FontDownloadOutlined, RestoreOutlined, Undo, Redo } from '@mui/icons-material';

// //custom components
// import ToolbarButton from './components/ToolbarButton';
// import Alignment from './components/Alignment';
// import Typography from './components/Typography';
// import FontSize from './components/FontSize';
// import List from './components/List';
// import Link from './components/Link';
// import FontFamily from './components/FontFamily';
// import Variable from './components/Variable'
// import LineHeight from './components/LineHeight';
// import LetterSpacing from './components/LetterSpacing';
// import Color from './components/Color';
// import { redo, undo } from 'prosemirror-history';

// const Toolbar = ({
//     onFontButtonClick,
//     fontChangeCallback,
//     getFontFamily,
//     onTextColorButtonClick,
//     onBgColorButtonClick,
//     textColorChangeCallback,
//     bgColorChangecallback,
//     toolbarItems = [],
//     getTextColor,
//     getBackgroundColor,
// }) => {

//     const { editorView, resetEditorState, defaultTag, defaultStyles } = useProseContext();
//     const containerRef = useRef(null);
//     // const [containerWidth, setContainerWidth] = useState(0)

//     // useEffect(() => {
//     //     const updateWidth = () => {
//     //         if (containerRef.current) {
//     //             setContainerWidth(containerRef.current.getBoundingClientRect().width);
//     //         }
//     //     };

//     //     // Initialize the ResizeObserver
//     //     const resizeObserver = new ResizeObserver(updateWidth);

//     //     if (containerRef.current) {
//     //         resizeObserver.observe(containerRef.current);
//     //     }

//     //     // Update width on mount
//     //     updateWidth();

//     //     // Cleanup the observer on component unmount
//     //     return () => {
//     //         resizeObserver.disconnect();
//     //     };
//     // }, []);


//     const dispatch = editorView?.current?.dispatch;
//     const state = editorView?.current?.state;




//     const caseChange = (caseType) => {
//         applyCase(caseType)(state, dispatch)
//     };


//     const toggleBold = () => toggleMarkType('strong')(state, dispatch);
//     const toggleItalic = () => toggleMarkType('em')(state, dispatch);
//     const toggleUnderline = () => toggleMarkType('underline')(state, dispatch);
//     const toggleSubscript = () => toggleMarkType('subscript')(state, dispatch);
//     const toggleSuperscript = () => toggleMarkType('superscript')(state, dispatch);
//     const toggleStrikethrough = () => toggleMarkType('strikethrough')(state, dispatch);
//     const toggleUppercase = () => caseChange('uppercase');
//     const toggleLowercase = () => caseChange('lowercase');
//     const handleUndo = () => undo(state, dispatch);
//     const handleRedo = () => redo(state, dispatch);


//     const selectionContainsMarkType = (markType) => {
//         if (!editorView?.current) return false;
//         const { state } = editorView.current;
//         const { from, to, empty } = state.selection;
//         const { doc } = state;

//         if (empty) {
//             // Check stored marks or marks at the cursor
//             const storedMarks = state.storedMarks || state.selection.$from.marks();
//             return storedMarks.some(mark => mark.type === markType);
//         }

//         let hasMark = false;

//         doc.nodesBetween(from, to, (node) => {
//             if (hasMark) return false; // Stop traversal early
//             if (!node.isText) return true;
//             hasMark = node.marks.some(mark => mark.type === markType);
//             return !hasMark;
//         });
//         return hasMark;
//     };


//     const activeToolbarButton = (markName) => {
//         if (!editorView?.current) return false;
//         const { state } = editorView.current;
//         const markType = state.schema.marks[markName];
//         return markType ? selectionContainsMarkType(markType) : false;
//     };


//     const handleDivMouseDown = (e) => {
//         if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
//             e.preventDefault();
//         }
//     };


//     const defaultMarks = () => {
//         const tagMap = {
//             h1: 'heading_1',
//             h2: 'heading_2',
//             h3: 'heading_3',
//             h4: 'heading_4',
//             h5: 'heading_5',
//             h6: 'heading_6',
//             p: 'paragraph',
//         }
//         return defaultStyles[tagMap[defaultTag]]
//     }

//     const renderMap = {
//         bold: <ToolbarButton onClick={toggleBold} active={activeToolbarButton('strong')} children={<FormatBold />} title={'Bold'} />,
//         italic: <ToolbarButton onClick={toggleItalic} active={activeToolbarButton('em')} children={<FormatItalic />} title={'Italic'} />,
//         underline: <ToolbarButton onClick={toggleUnderline} active={activeToolbarButton('underline')} children={<FormatUnderlined />} title={'Underline'} />,
//         strikethrough: <ToolbarButton onClick={toggleStrikethrough} active={activeToolbarButton('strikethrough')} children={<StrikethroughS />} title={'Strikethrough'} />,
//         subscript: <ToolbarButton onClick={toggleSubscript} active={activeToolbarButton('subscript')} children={<Subscript />} title={'Subscript'} />,
//         superscript: <ToolbarButton onClick={toggleSuperscript} active={activeToolbarButton('superscript')} children={<Superscript />} title={'Superscript'} />,
//         uppercase: <ToolbarButton onClick={toggleUppercase} active={activeToolbarButton('uppercase')} children={<span style={{ fontSize: 18 }}>A</span>} title={'Uppercase'} />,
//         lowercase: <ToolbarButton onClick={toggleLowercase} active={activeToolbarButton('lowercase')} children={<span style={{ fontSize: 18 }}>a</span>} title={'Lowercase'} />,
//         reset: <ToolbarButton onClick={() => resetAllStyling(state, dispatch, defaultMarks())} children={<RestoreOutlined />} title={'Reset'} />,

//         alignment: <Alignment />,
//         list: <List />,
//         lineHeight: <LineHeight />,
//         letterSpacing: <LetterSpacing />,
//         link: <Link />,
//         variable: <Variable />,
//         divider: <Divider orientation={'vertical'} sx={{ height: 25 }} />,
//         fontSize: <FontSize />,
//         typography: <Typography />,
//         fontFamily: <FontFamily onFontButtonClick={onFontButtonClick} fontChangeCallback={fontChangeCallback} getFontFamily={getFontFamily} />,
//         color: (
//             <Color
//                 textColorChangeCallback={textColorChangeCallback}
//                 bgColorChangecallback={bgColorChangecallback}
//                 onClickofTextColor={onTextColorButtonClick}
//                 onClickOfBgColor={onBgColorButtonClick}
//                 textColor={getTextColor}
//                 bgColor={getBackgroundColor}
//             />
//         ),
//         undo: <ToolbarButton onClick={handleUndo} children={<Undo />} title={'Undo'} />,
//         redo: <ToolbarButton onClick={handleRedo} children={<Redo />} title={'Redo'} />,
//     };

//     return (
//         <>
//             {!editorView?.current ?
//                 <>
//                     <div
//                         ref={containerRef}
//                         style={{
//                             display: 'flex',
//                             gap: '6px',
//                             alignItems: 'center',
//                             padding: '6px',
//                             width: '100%'
//                         }}
//                     />
//                 </>
//                 :
//                 <div
//                     ref={containerRef}
//                     style={{
//                         display: 'flex',
//                         gap: '6px',
//                         alignItems: 'center',
//                         padding: '6px',
//                         width: '100%',
//                         overflow: 'auto hidden'
//                     }}
//                     onMouseDown={handleDivMouseDown}
//                 >
//                     {toolbarItems.map((item, idx) => (
//                         <React.Fragment key={idx}>
//                             {renderMap[item] || null}
//                         </React.Fragment>
//                     ))}
//                 </div>
//             }
//         </>
//     );
// };

// export default Toolbar;



// src/components/Prosemirror/Toolbar.js

import React, { useEffect, useRef, useState } from 'react';
// import { toggleMark } from 'prosemirror-commands';

import { applyCase, resetAllStyling, toggleMarkType } from './utils/Utils';
import { useProseContext } from './ProseContext';

import { Divider } from '@mui/material';
import { FormatBold, FormatItalic, StrikethroughS, FormatUnderlined, Subscript, Superscript, FontDownloadOutlined, RestoreOutlined, Undo, Redo } from '@mui/icons-material';

//custom components
import ToolbarButton from './components/ToolbarButton';
import Alignment from './components/Alignment';
import Typography from './components/Typography';
import FontSize from './components/FontSize';
import List from './components/List';
import Link from './components/Link';
import FontFamily from './components/FontFamily';
import Variable from './components/Variable'
import LineHeight from './components/LineHeight';
import LetterSpacing from './components/LetterSpacing';
import Color from './components/Color';
import { redo, undo } from 'prosemirror-history';
import Image from './components/Image';

const Toolbar = ({
    onFontButtonClick,
    fontChangeCallback,
    getFontFamily,
    onTextColorButtonClick,
    onBgColorButtonClick,
    textColorChangeCallback,
    bgColorChangecallback,
    toolbarItems = [],
    getTextColor,
    getBackgroundColor,
    variableOptions,
    imageUploadFn,
}) => {

    const { editorView, resetEditorState, defaultTag, defaultStyles } = useProseContext();
    const containerRef = useRef(null);
    // const [containerWidth, setContainerWidth] = useState(0)

    // useEffect(() => {
    //     const updateWidth = () => {
    //         if (containerRef.current) {
    //             setContainerWidth(containerRef.current.getBoundingClientRect().width);
    //         }
    //     };

    //     // Initialize the ResizeObserver
    //     const resizeObserver = new ResizeObserver(updateWidth);

    //     if (containerRef.current) {
    //         resizeObserver.observe(containerRef.current);
    //     }

    //     // Update width on mount
    //     updateWidth();

    //     // Cleanup the observer on component unmount
    //     return () => {
    //         resizeObserver.disconnect();
    //     };
    // }, []);


    const dispatch = editorView?.current?.dispatch;
    const state = editorView?.current?.state;




    const caseChange = (caseType) => {
        applyCase(caseType)(state, dispatch)
    };


    const toggleBold = () => toggleMarkType('strong')(state, dispatch);
    const toggleItalic = () => toggleMarkType('em')(state, dispatch);
    const toggleUnderline = () => toggleMarkType('underline')(state, dispatch);
    const toggleSubscript = () => toggleMarkType('subscript')(state, dispatch);
    const toggleSuperscript = () => toggleMarkType('superscript')(state, dispatch);
    const toggleStrikethrough = () => toggleMarkType('strikethrough')(state, dispatch);
    const toggleUppercase = () => caseChange('uppercase');
    const toggleLowercase = () => caseChange('lowercase');
    const handleUndo = () => undo(state, dispatch);
    const handleRedo = () => redo(state, dispatch);


    const selectionContainsMarkType = (markType) => {
        if (!editorView?.current) return false;
        const { state } = editorView.current;
        const { from, to, empty } = state.selection;
        const { doc } = state;

        if (empty) {
            // Check stored marks or marks at the cursor
            const storedMarks = state.storedMarks || state.selection.$from.marks();
            return storedMarks.some(mark => mark.type === markType);
        }

        let hasMark = false;

        doc.nodesBetween(from, to, (node) => {
            if (hasMark) return false; // Stop traversal early
            if (!node.isText) return true;
            hasMark = node.marks.some(mark => mark.type === markType);
            return !hasMark;
        });
        return hasMark;
    };


    const activeToolbarButton = (markName) => {
        if (!editorView?.current) return false;
        const { state } = editorView.current;
        const markType = state.schema.marks[markName];
        return markType ? selectionContainsMarkType(markType) : false;
    };


    const handleDivMouseDown = (e) => {
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
        }
    };


    const defaultMarks = () => {
        if (!defaultTag || !defaultStyles) return null;
        const tagMap = {
            h1: 'heading_1',
            h2: 'heading_2',
            h3: 'heading_3',
            h4: 'heading_4',
            h5: 'heading_5',
            h6: 'heading_6',
            p: 'paragraph',
        }
        return defaultStyles[tagMap[defaultTag]]
    }

    const renderMap = {
        bold: <ToolbarButton onClick={toggleBold} active={activeToolbarButton('strong')} children={<FormatBold />} title={'Bold'} />,
        italic: <ToolbarButton onClick={toggleItalic} active={activeToolbarButton('em')} children={<FormatItalic />} title={'Italic'} />,
        underline: <ToolbarButton onClick={toggleUnderline} active={activeToolbarButton('underline')} children={<FormatUnderlined />} title={'Underline'} />,
        strikethrough: <ToolbarButton onClick={toggleStrikethrough} active={activeToolbarButton('strikethrough')} children={<StrikethroughS />} title={'Strikethrough'} />,
        subscript: <ToolbarButton onClick={toggleSubscript} active={activeToolbarButton('subscript')} children={<Subscript />} title={'Subscript'} />,
        superscript: <ToolbarButton onClick={toggleSuperscript} active={activeToolbarButton('superscript')} children={<Superscript />} title={'Superscript'} />,
        uppercase: <ToolbarButton onClick={toggleUppercase} active={activeToolbarButton('uppercase')} children={<span style={{ fontSize: 18 }}>A</span>} title={'Uppercase'} />,
        lowercase: <ToolbarButton onClick={toggleLowercase} active={activeToolbarButton('lowercase')} children={<span style={{ fontSize: 18 }}>a</span>} title={'Lowercase'} />,
        reset: <ToolbarButton onClick={() => resetAllStyling(state, dispatch, defaultMarks())} children={<RestoreOutlined />} title={'Reset'} />,

        alignment: <Alignment />,
        list: <List />,
        lineHeight: <LineHeight />,
        letterSpacing: <LetterSpacing />,
        link: <Link />,
        variable: <Variable variableOptions={variableOptions} />,
        divider: <Divider orientation={'vertical'} sx={{ height: 25 }} />,
        fontSize: <FontSize />,
        typography: <Typography />,
        fontFamily: <FontFamily onFontButtonClick={onFontButtonClick} fontChangeCallback={fontChangeCallback} getFontFamily={getFontFamily} />,
        color: (
            <Color
                textColorChangeCallback={textColorChangeCallback}
                bgColorChangecallback={bgColorChangecallback}
                onClickofTextColor={onTextColorButtonClick}
                onClickOfBgColor={onBgColorButtonClick}
                textColor={getTextColor}
                bgColor={getBackgroundColor}
            />
        ),
        undo: <ToolbarButton onClick={handleUndo} children={<Undo />} title={'Undo'} />,
        redo: <ToolbarButton onClick={handleRedo} children={<Redo />} title={'Redo'} />,
        image: <Image imageUploadFn={imageUploadFn} />,
    };

    return (
        <>
            {!editorView?.current ?
                <>
                    <div
                        ref={containerRef}
                        style={{
                            display: 'flex',
                            gap: '6px',
                            alignItems: 'center',
                            padding: '6px',
                            width: '100%'
                        }}
                    />
                </>
                :
                <div
                    ref={containerRef}
                    style={{
                        display: 'flex',
                        gap: '6px',
                        alignItems: 'center',
                        padding: '6px',
                        width: '100%',
                        overflow: 'auto hidden'
                    }}
                    onMouseDown={handleDivMouseDown}
                >
                    {toolbarItems.map((item, idx) => (
                        <React.Fragment key={idx}>
                            {renderMap[item] || null}
                        </React.Fragment>
                    ))}
                </div>
            }
        </>
    );
};


export default Toolbar;