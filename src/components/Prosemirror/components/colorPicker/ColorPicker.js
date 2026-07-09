import React, { useEffect, useRef, useCallback } from "react";
import { hexToRgba, rgbaToHex } from "./utils/convert";
import { RgbaColorPicker } from "./common/RgbaColorPicker";

const ColorPicker = ({ color, onChange }) => {
    const timeoutRef = useRef(null);

    const debouncedOnChange = useCallback((value) => {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            onChange(rgbaToHex(value));
        }, 300);
    }, [onChange]);

    useEffect(() => {
        return () => clearTimeout(timeoutRef.current);
    }, []);

    return (
        <RgbaColorPicker color={hexToRgba(color)} onChange={debouncedOnChange} />
    );
};

export default ColorPicker;
