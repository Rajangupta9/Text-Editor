import React, { useCallback, useEffect, useRef, useState } from 'react'
import ToolbarButton from './ToolbarButton'
import { Add, FontDownloadOutlined } from '@mui/icons-material'
import { useProseContext } from '../ProseContext';
import { applyBackgroundColor, applyColorToAllNodes, applyFakeSelection, applyTextColor } from '../utils/Utils';
import { TextSelection } from 'prosemirror-state';
import { Box, Divider, IconButton, Menu, MenuItem, Stack, TextField } from '@mui/material';
import ColorPicker from './colorPicker/ColorPicker';
import { WebColorPicker } from './colorPicker/common/WebColorPicker';
import { getTextColor, getBackgroundColor } from '../utils/Active';

const COLORS = ['#FFFFFF', '#F4F4F4', '#CCD5AE', '#E9EDC9', '#FEFAE0', '#FAEDCD', '#D4A373', '#CDB4DB', '#FFC8DD', '#FFAFCC', '#BDE0FE', '#A2D2FF', '#8ECAE6', '#219EBC', '#0081A7', '#2A9D8F', '#52B788', '#D9ED92', '#FFCB77', '#F4A261', '#E76F51', '#FF6B6B', '#C9184A', '#FFB5A7', '#E5989B', '#B5838D', '#6D6875', '#0D1B2A', '#1B263B', '#415A77', '#778DA9', '#E0E1DD', '#F8F9FA', '#343A40', '#146EF5', '#0F1E35', '#FF9F1C', '#FFBF69', '#CBF3F0', '#2EC4B6', '#7F5539', '#A5A58D', '#6C584C', '#8D99AE', '#EF476F', '#FFD166', '#06D6A0', '#118AB2', '#073B4C', '#F7E1D7', '#A0C4FF', '#B9FBC0', '#FFDAC1', '#9D4EDD'];

const Color = ({ colors = null, textColorChangeCallback = null, bgColorChangecallback = null, onClickofTextColor = null, onClickOfBgColor = null, textColor, bgColor }) => {

    const { editorView, editorState } = useProseContext();
    const state = editorView.current.state;
    const dispatch = editorView.current.dispatch;

    const [anchorEl, setAnchorEl] = useState(null);
    const [menuType, setMenuType] = useState(null);
    const [showColorPicker, setShowColorPicker] = useState(false);

    const renderColors = colors ?? COLORS;

    useEffect(() => {
        const debounceTimeout = setTimeout(() => {
            if (onClickOfBgColor && onClickofTextColor) {
                if (onTextColorChange && onBgColorChange) {
                    textColorChangeCallback(onTextColorChange);
                    bgColorChangecallback(onBgColorChange);
                }
            }
        }, 300); // debounce duration in milliseconds

        return () => clearTimeout(debounceTimeout);
    }, [editorState]);

    const onTextColorChange = (color) => {
        const listApplied = applyColorToAllNodes(color, null)(editorView.current.state, editorView.current.dispatch);
        if (!listApplied) {
            applyTextColor(color)(state, dispatch);
        }
        // handleClose()
        const view = editorView.current

        setTimeout(() => {
            view.focus();
        }, 0);
    }

    const onBgColorChange = (color) => {
        applyBackgroundColor(color)(state, dispatch)
        const view = editorView.current
        setTimeout(() => {
            view.focus();
        }, 0);
    }

    const handleClickOnTextColor = (event) => {
        if (onClickofTextColor) {
            onClickofTextColor()
            if (onTextColorChange) {
                textColorChangeCallback(onTextColorChange);
                // textColor && textColor(editorState.getColor)
                textColor && textColor(getTextColor(editorView))
            }
        } else {
            setAnchorEl(event.currentTarget)
            setMenuType('text')
        }
    }

    const handleClickOnBgColor = (event) => {
        if (onClickOfBgColor) {
            onClickOfBgColor()
            if (onBgColorChange) {
                bgColorChangecallback(onBgColorChange);
                // bgColor && bgColor(editorState.getBackgroundColor)
                bgColor && bgColor(getBackgroundColor(editorView) ?? '')
            }
        }
        else {
            setAnchorEl(event.currentTarget)
            setMenuType('bg')
        }
    }

    const handleColorSelect = (color) => {
        if (menuType === 'text') {
            onTextColorChange(color)
        } else {
            onBgColorChange(color)
        }
        handleClose()
    }

    const handleClose = () => {
        setAnchorEl(null)
        setMenuType(null)
        setShowColorPicker(false)
    }


    const handleAddClick = () => {
        setShowColorPicker(true);
    };

    const handleCustomColorChange = (color) => {
        handleColorSelect(color);
    };

    const timeoutRef = useRef(null);

    const debouncedOnChange = useCallback((value) => {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            handleColorSelect(value);
        }, 300);
    }, [handleColorSelect]);

    useEffect(() => {
        return () => clearTimeout(timeoutRef.current);
    }, []);

    const [customColor, setCustomColor] = useState('');
    const [isValidHex, setIsValidHex] = useState(true);

    useEffect(() => {
        setCustomColor(editorState.getColor ?? editorState.getBackgroundColor)
    }, [editorState])

    const isHexColor = (value) => /^#([0-9A-Fa-f]{3}){1,2}$/.test(value);

    const handleTextFieldChange = (e) => {
        const value = e.target.value;
        setCustomColor(value);
        const isValid = isHexColor(value);
        setIsValidHex(isValid);

        if (isValid) {
            debouncedOnChange(value);
        }
    };

    return (
        <>
            <ToolbarButton
                children={
                    <div style={{ width: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: '2px' }}>
                        <p style={{ fontSize: '16px', fontWeight: 800, lineHeight: '16px' }}>A</p>
                        <div style={{ height: '4px', width: '20px', borderRadius: '10px', backgroundColor: getTextColor(editorView) || '#000000' }} />
                    </div>
                }
                onClick={handleClickOnTextColor}
                title={'Text color'}

            />

            <ToolbarButton
                children={<FontDownloadOutlined />}
                onClick={handleClickOnBgColor}
                title={'Background color'}
            />


            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
            >
                <Box display="flex" flexWrap="wrap" width={270} p={1}>
                    {showColorPicker ?
                        <Box width="100%" mt={1} px={1}>
                            <Box height={200}>
                                <ColorPicker
                                    color={editorState.getColor ?? editorState.getBackgroundColor}
                                    onChange={handleCustomColorChange}
                                />
                            </Box>
                            <Stack direction={'row'} alignItems={'start'} gap={1} mt={2}>
                                {/* <TextField sx={{ '& .MuiInputBase-root': { height: '40px' } }} value={editorState.getColor ?? editorState.getBackgroundColor ?? ''} onChange={(e) => debouncedOnChange(e.target.value)} /> */}
                                <TextField
                                    sx={{ '& .MuiInputBase-root': { height: '40px' }, '& .MuiFormHelperText-root': { margin: 0 } }}
                                    value={customColor}
                                    onChange={handleTextFieldChange}
                                    error={!isValidHex}
                                    helperText={!isValidHex ? 'Enter a valid hex code' : ''}
                                    placeholder="#AABBCC"
                                    onClick={() => applyFakeSelection(editorView.current)}
                                />
                                <Box sx={{
                                    flexShrink: 0, height: 40, width: 40, borderRadius:
                                        '50%', backgroundColor: editorState.getColor ?? editorState.getBackgroundColor ?? '#fff',
                                    border: '1px solid #e2e2e2'
                                }}
                                />
                            </Stack>
                        </Box>
                        :
                        <>
                            {renderColors.map((color) => (
                                <MenuItem
                                    key={color}
                                    onClick={() => handleColorSelect(color)}
                                    style={{ backgroundColor: color, width: 30, height: 30, margin: 4, minWidth: 30, borderRadius: '4px', border: '1px solid #e2e2e2' }}
                                />
                            ))}
                            <Box mt={1} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconButton onClick={handleAddClick} sx={{ bgcolor: '#eee' }}>
                                    <Add />
                                </IconButton>
                                <WebColorPicker setColor={(color) => handleColorSelect(color)} setShowPicker={handleClose} />
                            </Box>
                        </>
                    }
                </Box>
            </Menu>

        </>
    )
}

export default Color
