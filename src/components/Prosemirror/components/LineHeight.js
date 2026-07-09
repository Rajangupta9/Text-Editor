import React, { useEffect, useState } from 'react';
import { Menu, Box, Slider, Typography, Stack } from '@mui/material';
import FormatLineSpacingIcon from '@mui/icons-material/FormatLineSpacing';
import ToolbarButton from './ToolbarButton';
import { useProseContext } from '../ProseContext';
import { setLineHeight } from '../utils/Utils';

const LineHeight = () => {

    const { editorView, editorState } = useProseContext();

    const [anchorEl, setAnchorEl] = useState(null);

    const [lineHeight, setHeight] = useState(editorState.getLineHeight);

    useEffect(() => {
        if (editorState.getLineHeight) {
            setHeight(editorState.getLineHeight);
        } else {
            setHeight(1.5)
        }
    }, [editorState.getLineHeight])

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };


    const handleLineHeightChange = (value) => {
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;
        setLineHeight(value)(state, dispatch)
    }

    return (
        <>
            <ToolbarButton onClick={handleOpen} title={"Line height"}>
                <FormatLineSpacingIcon />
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
                        <Typography>Line height</Typography>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                            <Slider
                                value={parseFloat(editorState.getLineHeight) || 1.5}
                                onChange={(e) => handleLineHeightChange(e.target.value)}
                                step={0.1}
                                min={1}
                                max={3}
                            />
                            <input
                                type="number"
                                title="Font size"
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
                                value={lineHeight}
                                onChange={(e) => setHeight(e.target.value)}
                                max={3}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleLineHeightChange(e.target.value)
                                    }
                                }}
                                onBlur={(e) => handleLineHeightChange(e.target.value)}
                            />
                        </Stack>
                    </Stack>
                </Box>
            </Menu>
        </>
    );
};

export default LineHeight;
