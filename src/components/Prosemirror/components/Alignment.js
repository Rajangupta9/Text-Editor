import React, { useState } from 'react';
import ToolbarButton from './ToolbarButton';
import { Menu, Stack } from '@mui/material';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify';
import { useProseContext } from '../ProseContext';
import { setTextAlign } from '../utils/Utils';
import { TextSelection } from 'prosemirror-state';

const alignmentOptions = [
    { value: 'left', icon: <FormatAlignLeftIcon />, label: 'Align Left' },
    { value: 'center', icon: <FormatAlignCenterIcon />, label: 'Align Center' },
    { value: 'right', icon: <FormatAlignRightIcon />, label: 'Align Right' },
    { value: 'justify', icon: <FormatAlignJustifyIcon />, label: 'Justify' }
];

const Alignment = () => {

    const { editorView, editorState } = useProseContext();

    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const currentIcon = alignmentOptions.find(opt => opt.value === (editorState.getTextAlignment || 'left'))?.icon;


    const handleAligmnentClick = (value) => {
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;
        setTextAlign(value)(state, dispatch);
        handleClose()
    }

    return (
        <>
            <ToolbarButton onClick={handleClick} title={'Text alignment'}>
                {currentIcon}
            </ToolbarButton>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => handleClose(null)}
                PaperProps={{
                    sx: {
                        padding: '4px',
                        '& .MuiList-root': { padding: 0 }
                    }
                }}
            >
                <Stack direction={'row'} gap={'4px'}>
                    {alignmentOptions.map((option) => (
                        <ToolbarButton key={option.value} active={editorState.getTextAlignment === option.value} onClick={() => handleAligmnentClick(option.value)} title={option.value}>
                            {option.icon}
                        </ToolbarButton>
                    ))}
                </Stack>
            </Menu>
        </>
    );
};

export default Alignment;
