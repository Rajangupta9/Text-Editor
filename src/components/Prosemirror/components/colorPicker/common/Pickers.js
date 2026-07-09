import React, { useState } from 'react';
import { IconButton } from '@mui/material';
import ColorizeIcon from '@mui/icons-material/Colorize';
import { WebColorPicker } from '@/app/builder/email/styling/ColorPicker';

const Dropper = ({ onClick, disabled }) => {
    return (
        <IconButton onClick={onClick} disabled={disabled}>
            <ColorizeIcon />
        </IconButton>

    )
}
const Pickers = ({ setColor, setShowPicker }) => {

    const handleColorSelected = (pickedColor) => {
        setColor(pickedColor.hex)
    }
    return (
        <>
            <WebColorPicker setColor={setColor} setShowPicker={setShowPicker} />
        </>
    );
};

export default Pickers;
