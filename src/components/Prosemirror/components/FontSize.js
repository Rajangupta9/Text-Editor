import React, { useEffect, useState } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { Add, Remove } from '@mui/icons-material';
import { useProseContext } from '../ProseContext';
import { applyFakeSelection, applyFontSize } from '../utils/Utils';
import { getFontSize } from '../utils/Active';


const FontSize = () => {

    const { editorView } = useProseContext();


    const fontSizeValue = parseInt(getFontSize(editorView), 10) || 16;
    const [fontSize, setFontSize] = useState(fontSizeValue);


    const handleChange = (e, mode) => {
        let size = mode === 'click' ? e : e.target.value;

        if (!size || !editorView.current) return;

        const view = editorView.current;
        const { state, dispatch } = view;
        const { schema, selection } = state;
        const { from, to, empty } = selection;
        const markType = schema.marks.fontSize;

        if (!markType) return;

        const tr = state.tr;

        // Normalize size (add px if needed)
        const sizePx = typeof size === 'string' && size.endsWith('px') ? size : `${size}px`;

        if (empty) {
            // Remove any existing stored fontSize mark
            tr.removeStoredMark(markType);
            // Apply new fontSize as stored mark for future typed text
            tr.addStoredMark(markType.create({ size: sizePx }));
        } else {
            // Remove existing fontSize marks from selection
            tr.removeMark(from, to, markType);
            // Apply new mark to the selected range
            tr.addMark(from, to, markType.create({ size: sizePx }));
        }

        dispatch(tr.scrollIntoView());
    };


    useEffect(() => {
        setFontSize(fontSizeValue)
    }, [fontSizeValue])

    return (
        <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
            <Box
                sx={{
                    border: '1px solid',
                    borderColor: '#dcdfe4',
                    height: '32px',
                    bgcolor: '#ffffff',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                {/* Decrease Button */}
                <Button
                    sx={{
                        minWidth: 0,
                        borderRadius: 0,
                        width: '32px',
                        borderRight: '1px solid',
                        borderRightColor: '#dcdfe4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        height: '100%',
                        padding: 0
                    }}
                    onClick={() => handleChange(fontSize - 1, 'click')} // Decrease font size by 1, add 'px' as a string
                >
                    <Remove sx={{ fontSize: '18px' }} />
                </Button>

                {/* Font Size Input */}
                <input
                    type="number"
                    title="Font size"
                    style={{
                        border: 'none',
                        width: '40px',
                        outline: 'none',
                        textAlign: 'center',
                        height: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '8px',
                    }}
                    value={fontSize}
                    onChange={(e) => setFontSize(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            handleChange(e);
                        }
                    }}
                    onBlur={handleChange}
                    onClick={() => applyFakeSelection(editorView.current)}
                />

                {/* Increase Button */}
                <Button
                    sx={{
                        minWidth: 0,
                        borderRadius: 0,
                        width: '32px',
                        borderLeft: '1px solid',
                        borderLeftColor: '#dcdfe4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        height: '100%',
                        padding: 0
                    }}
                    onClick={() => handleChange(fontSize + 1, 'click')} // Increase font size by 1, add 'px' as a string
                >
                    <Add sx={{ fontSize: '18px' }} />
                </Button>
            </Box>
        </Stack>
    );
};

export default FontSize;

