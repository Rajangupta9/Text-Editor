import React, { useState } from 'react';
import ToolbarButton from './ToolbarButton';
import {
    Menu,
    Stack
} from '@mui/material';

import { FormatListBulleted, FormatListNumbered } from '@mui/icons-material';
import { useProseContext } from '../ProseContext';
import { toggleList } from '../utils/Utils';

const listOptions = [
    { value: 'bullet', icon: <FormatListBulleted />, },
    { value: 'ordered', icon: <FormatListNumbered /> },
];

const List = () => {

    const { editorView, editorState } = useProseContext();


    const [anchorEl, setAnchorEl] = useState(null);
    const [list, setList] = useState('bullet'); // default list

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = (value) => {
        if (value) {
            setList(value);
        }
        setAnchorEl(null);
    };

    const currentIcon = listOptions.find(opt => opt.value === list)?.icon;

    const toggleBulletList = () => {
        const view = editorView.current
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;
        if (!editorView?.current) return;
        const { bullet_list } = state.schema.nodes;
        toggleList(bullet_list)(state, dispatch);
        setAnchorEl(null);
    };

    const toggleOrderedList = () => {
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;
        if (!editorView?.current) return;
        const { ordered_list } = state.schema.nodes;
        toggleList(ordered_list)(state, dispatch);
        setAnchorEl(null);
    };

    return (
        <>
            <ToolbarButton title={"List"} onClick={handleClick}>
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
                    {listOptions.map((option) => (
                        <ToolbarButton key={option.value} active={editorState.getListStyle === option.value} onClick={() => {
                            if (option.value === 'bullet') {
                                toggleBulletList()
                            } else {
                                toggleOrderedList()
                            }
                        }}
                            title={option.value}>
                            {option.icon}
                        </ToolbarButton>
                    ))}
                </Stack>
            </Menu>
        </>
    );
};

export default List;
