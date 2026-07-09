import React from 'react';
import { Select, MenuItem, FormControl } from '@mui/material';
import { useProseContext } from '../ProseContext';
import { setClassName, setHeading, setParagraph } from '../utils/Utils';
import { TextSelection } from 'prosemirror-state';

const Typography = () => {

    const { editorView, defaultStyles } = useProseContext();

    const state = editorView.current.state;
    const dispatch = editorView.current.dispatch;

    // Common sx styles for MenuItem
    const menuItemStyles = {
        borderRadius: '6px',
        marginBottom: '1px',
        '&:hover': {
            backgroundColor: '#f0f0f0',
        },
    };

    const onTypographyChange = (e) => {
        const value = e.target.value;
        const isParagraph = value === 'paragraph';
        const headingLevel = !isNaN(parseInt(value)) ? parseInt(value) : null;

        const style = isParagraph
            ? defaultStyles.paragraph
            : defaultStyles[`heading_${headingLevel}`];

        const className = isParagraph
            ? 'paragraph'
            : headingLevel
                ? `heading_${headingLevel}`
                : '';
        setClassName(className, style)(state, dispatch)
        const { selection } = state;
        const { from, to } = selection;
        const view = editorView.current

        setTimeout(() => {
            view.focus();
            const newTr = view.state.tr.setSelection(
                TextSelection.create(view.state.doc, from, to)
            );
            view.dispatch(newTr);
        }, 0);
    }

    const getTypography = (editorView) => {
        if (!editorView?.current) return null;
        const { state } = editorView.current;
        const { $from, $to } = state.selection;
        let className = null;
        state.doc.nodesBetween($from.pos, $to.pos, (node) => {
            const nodeClass = node.attrs.class || '';
            if (nodeClass) {
                className = nodeClass;
                return false;
            }
            return true;
        });
        let newName = 'paragraph';
        if (className) {
            if (className.startsWith('heading')) {
                const level = className.split('_')[1];
                newName = `${level}`;
            } else {
                newName = className;
            }
        }
        return newName;
    };


    return (
        <FormControl sx={{ minWidth: 150 }}>
            <Select
                value={getTypography(editorView) || 'paragraph'}
                onChange={onTypographyChange}
                sx={{ height: 32, width: 150, minHeight: 0 }}
                MenuProps={{
                    PaperProps: {
                        sx: {
                            padding: '6px',
                            '& .MuiList-root': { padding: 0 },
                        },
                    },
                }}
            >
                <MenuItem value="paragraph" sx={menuItemStyles}>Paragraph</MenuItem>
                <MenuItem value="1" sx={menuItemStyles}>Heading 1</MenuItem>
                <MenuItem value="2" sx={menuItemStyles}>Heading 2</MenuItem>
                <MenuItem value="3" sx={menuItemStyles}>Heading 3</MenuItem>
                <MenuItem value="4" sx={menuItemStyles}>Heading 4</MenuItem>
                <MenuItem value="5" sx={menuItemStyles}>Heading 5</MenuItem>
                <MenuItem value="6" sx={menuItemStyles}>Heading 6</MenuItem>
            </Select>
        </FormControl>
    );
};

export default Typography;
