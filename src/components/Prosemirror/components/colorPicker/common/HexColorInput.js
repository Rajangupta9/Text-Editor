import React, { useCallback } from "react";

import { validHex } from "../utils/validate";
import { ColorInput } from "./ColorInput";

const prefix = (value) => "#" + value;

const HexColorInput = (props) => {
    const { prefixed, alpha, ...rest } = props;

    /** Escapes all non-hexadecimal characters including "#" */
    const escape = useCallback(
        (value) => value.replace(/([^0-9A-F]+)/gi, "").substring(0, alpha ? 8 : 6),
        [alpha]
    );

    /** Validates hexadecimal strings */
    const validate = useCallback((value) => validHex(value, alpha), [alpha]);

    return (
        <ColorInput
            {...rest}
            escape={escape}
            format={prefixed ? prefix : undefined}
            process={prefix}
            validate={validate}
        />
    );
};

export default HexColorInput;