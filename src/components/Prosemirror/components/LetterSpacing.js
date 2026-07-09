import React, { useEffect, useState } from 'react';
import { Menu, Box, Slider, Typography, Stack, } from '@mui/material';
import FormatLineSpacingIcon from '@mui/icons-material/FormatLineSpacing';
import ToolbarButton from './ToolbarButton';
import { applyLetterSpacing } from '../utils/Utils';
import { useProseContext } from '../ProseContext';

const LetterSpacing = () => {

    const { editorView, editorState } = useProseContext();


    const [anchorEl, setAnchorEl] = useState(null);
    const [letterSpacing, setLetterSpacing] = useState(editorState.getLetterSpacing);

    useEffect(() => {
        const rawValue = editorState.getLetterSpacing;

        if (rawValue) {
            if (rawValue === 'normal') {
                setLetterSpacing(0.3);
            } else {
                const value = parseFloat(rawValue.toString().replace('px', ''));
                setLetterSpacing(isNaN(value) ? 0 : value);
            }
        } else {
            setLetterSpacing(0);
        }
    }, [editorState.getLetterSpacing, editorView]);


    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLetterSpacingChange = (e) => {

        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;

        let newValue = e.target.value;

        // Remove the 'px' suffix if it exists
        if (newValue.endsWith('px')) {
            newValue = newValue.slice(0, -2);
        }

        // Ensure that the value is numeric before updating the state
        if (!isNaN(newValue) && newValue >= 0) {
            setLetterSpacing(newValue);
            // onChange(`${newValue}px`); // Send the updated value with 'px'
            applyLetterSpacing(`${newValue}px`)(state, dispatch)
        }
    };

    const handleSliderChange = (e, newValue) => {
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;

        setLetterSpacing(newValue);
        applyLetterSpacing(`${newValue}px`)(state, dispatch)

    };


    return (
        <>
            <ToolbarButton onClick={handleOpen} title={'Letter spacing'}>
                <FormatLineSpacingIcon sx={{ rotate: '270deg' }} />
            </ToolbarButton>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                MenuListProps={{
                    onKeyDown: (e) => e.stopPropagation(),
                    sx: { padding: 0 }
                }}
            >
                <Box sx={{ p: 2, width: 300 }}>
                    <Stack spacing={1}>
                        <Typography>Letter spacing</Typography>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                            <Slider
                                value={parseFloat(letterSpacing)}
                                onChange={handleSliderChange}
                                step={0.1}
                                min={0}
                                max={5} // Adjust as needed
                            />
                            <input
                                title="Letter spacing"
                                type="number"
                                style={{
                                    border: '1px solid #d1d1d1',
                                    width: '40px',
                                    height: '40px',
                                    textAlign: 'center',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    padding: '8px',
                                    borderRadius: '6px'
                                }}
                                value={letterSpacing}
                                onChange={(e) => setLetterSpacing(parseFloat(e.target.value))}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleLetterSpacingChange(e);
                                    }
                                }}
                                onBlur={handleLetterSpacingChange}
                            />
                        </Stack>
                    </Stack>
                </Box>
            </Menu>
        </>
    );
};

export default LetterSpacing;
