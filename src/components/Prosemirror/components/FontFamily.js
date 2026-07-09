import React, { useEffect } from 'react';
import { FormControl, Select, MenuItem, Typography, Button } from '@mui/material';
import { applyFontFamily } from '../utils/Utils';
import { useProseContext } from '../ProseContext';
import { getFontFamily } from '../utils/Active';
import { TextSelection } from 'prosemirror-state';

const FontFamily = ({ onFontButtonClick, fontChangeCallback, getFontFamily: getFont }) => {

    const { editorView, editorState } = useProseContext();

    const onChangeFontFamily = (fontFamily) => {

        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;

        if (fontFamily) {
            applyFontFamily(fontFamily)(state, dispatch);
            // const { selection } = state;
            // const { from, to } = selection;
            // const view = editorView.current

            // setTimeout(() => {
            //     view.focus();
            //     const newTr = view.state.tr.setSelection(
            //         TextSelection.create(view.state.doc, from, to)
            //     );
            //     view.dispatch(newTr);
            // }, 0);
        }
    };

    useEffect(() => {
        const debounceTimeout = setTimeout(() => {
            if (onFontButtonClick) {
                fontChangeCallback(onChangeFontFamily)
            }
        }, 300)
        getFont && getFont(getFontFamily(editorView))
        return (() => clearTimeout(debounceTimeout))
    }, [editorState])

    return (
        <>
            {onFontButtonClick ?

                <Button variant='outlined' onClick={() => onFontButtonClick()}
                    sx={{ minHeight: 32, height: 32, textTransform: 'capitalize', width: 120, justifyContent: 'start' }}
                >
                    <Typography
                        sx={{
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                            maxWidth: '100%',
                            textAlign: 'left'
                        }}>
                        {getFontFamily(editorView)}
                    </Typography>
                </Button>

                :
                <FormControl size="small" sx={{ minWidth: 160 }}>
                    <Select
                        // value={editorState.getFontfamily || 'Arial'}
                        value={getFontFamily(editorView)}
                        onChange={(e) => onChangeFontFamily(e.target.value)}
                        displayEmpty
                        sx={{ height: 32, minHeight: 0 }}
                        renderValue={(selected) => selected || 'Select Font'}
                        MenuProps={{
                            PaperProps: {
                                sx: {
                                    padding: '6px', // Add padding inside the dropdown menu
                                    '& .MuiList-root': { padding: 0 }

                                },
                            },
                        }}
                    >
                        <MenuItem value="Arial">
                            <Typography fontFamily="Arial">Arial</Typography>
                        </MenuItem>
                        <MenuItem value="Courier New">
                            <Typography fontFamily="'Courier New'">Courier New</Typography>
                        </MenuItem>
                        <MenuItem value="Georgia">
                            <Typography fontFamily="Georgia">Georgia</Typography>
                        </MenuItem>
                        <MenuItem value="Times New Roman">
                            <Typography fontFamily="'Times New Roman'">Times New Roman</Typography>
                        </MenuItem>
                        <MenuItem value="Verdana">
                            <Typography fontFamily="Verdana">Verdana</Typography>
                        </MenuItem>
                    </Select>
                </FormControl>
            }
        </>
    );
};

export default FontFamily;
