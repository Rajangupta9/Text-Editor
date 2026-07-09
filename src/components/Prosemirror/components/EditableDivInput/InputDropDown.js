import React, { useRef, useState, useEffect } from 'react'
import { Box, Typography, Popper, Paper, ClickAwayListener, List, ListItemButton, ListItemText } from '@mui/material'
import { ArrowForwardIos } from '@mui/icons-material'

const InputDropdown = ({
    label,
    initialValue,
    onValueChange,
    keys = ['source', 'key', 'value'],
    options = [],
    identifierKey = 'key',
    labelKey = 'label',
    belongsTo = 'value',
    placeholder
}) => {
    const inputsRef = useRef({})
    const spanRef = useRef({})
    const boxRef = useRef(null)

    // const [values, setValues] = useState(initialValue || { source: '', key: '', value: '' }); 
    const [values, setValues] = useState(initialValue || Object.fromEntries(keys.map(k => [k, ''])));

    // State for which keys are actually active based on renderKey logic
    const [activeKeys, setActiveKeys] = useState(keys);
    // Stores display name for each field's selected key, e.g. { source: 'My Source', key: 'My Key' }
    const [labelMap, setLabelMap] = useState({})

    const [open, setOpen] = useState(false);
    const [currentKey, setCurrentKey] = useState(0);
    const [localOptions, setLocalOptions] = useState(options || [])

    // 1. EFFECT : Used to sink internal state AND populate human-readable labels on load
    useEffect(() => {
        if (initialValue) {
            setValues(initialValue);

            const newLabelMap = {};
            let currentLevelOptions = options;

            // Loop through the keys (source -> key -> value)
            keys.forEach((key) => {
                const currentId = initialValue[key];
                if (currentId && currentLevelOptions) {
                    // Find the option object that matches the initial ID
                    const foundOption = currentLevelOptions.find(
                        opt => String(opt[identifierKey]) === String(currentId)
                    );

                    if (foundOption) {
                        // Store the human-readable name
                        newLabelMap[key] = foundOption.name || foundOption[labelKey];
                        // Move deeper into the children for the next key in the loop
                        currentLevelOptions = foundOption.children;
                    }
                }
            });

            setLabelMap(newLabelMap);
        } else {
            // setValues({ source: '', key: '', value: '' });
            setValues(Object.fromEntries(keys.map(k => [k, ''])));
            setLabelMap({});
        }
    }, [initialValue, options]);

    // 2. EFFECT : Used for autowidth of inputbox
    useEffect(() => {
        const syncWidths = () => {
            keys.forEach((key) => {
                const spanEl = spanRef.current[key]
                const inputEl = inputsRef.current[key]
                if (spanEl && inputEl) {
                    const displayVal = labelMap[key] || values[key] || ' '
                    spanEl.textContent = displayVal
                    const width = spanEl.getBoundingClientRect().width
                    inputEl.style.width = `${width}px`
                }
            })
        }

        // Using requestAnimationFrame prevents the "jump to start" bug
        const frameId = requestAnimationFrame(syncWidths)
        return () => cancelAnimationFrame(frameId)
    }, [values, labelMap, keys])

    // 3. Dynamic Key Logic: Update activeKeys based on selection
    useEffect(() => {
        const firstValue = values[keys[0]];
        const selectedTopLevel = options.find(opt => opt[identifierKey] === firstValue);

        if (keys.length > 2 && selectedTopLevel && selectedTopLevel.renderKey === false) {
            setActiveKeys([keys[0], keys[2]]);
        } else {
            setActiveKeys(keys);
        }

    }, [values[keys[0]]]);

    const getRenderedString = (currentValues, currentLabels) => {
        return activeKeys
            .map((key, idx) => {
                const val = currentLabels[key] || currentValues[key] || '';
                if (idx === 0) return val;
                const prevKey = activeKeys[idx - 1];
                return currentValues[prevKey] ? `.${val}` : '';
            })
            .filter(Boolean)
            .join('');
    };

    const handleKeyDown = (e, field) => {
        const index = activeKeys.indexOf(field);
        const currentTypedValue = String(values[field] || "");

        if (e.key === '.') {
            // Find if the current text matches an option exactly
            const matchedOption = localOptions.find(
                (opt) => (opt.name || opt[labelKey]).toLowerCase() === currentTypedValue.toLowerCase()
            );

            // ONLY proceed to next field if we found a valid option match
            if (matchedOption) {
                e.preventDefault(); // Stop the dot from being typed into the current field

                const nextKey = activeKeys[index + 1];
                if (!nextKey) return;

                const finalValue = matchedOption[identifierKey];
                const finalLabel = matchedOption.name || matchedOption[labelKey];

                const newValues = { ...values, [field]: finalValue };
                const newLabelMap = { ...labelMap, [field]: finalLabel };

                if (index === 0 && keys.length > 2 && matchedOption?.renderKey === false) {
                    newValues[keys[1]] = '';
                    newLabelMap[keys[1]] = '';
                }

                setValues(newValues);
                setLabelMap(newLabelMap);
                onValueChange?.({ data: newValues, string: getRenderedString(newValues, newLabelMap) });

                // Set up options for the next dropdown
                if (matchedOption?.children && matchedOption.children.length > 0) {
                    setLocalOptions(matchedOption.children);
                    setOpen(true);
                } else {
                    setLocalOptions([]);
                    setOpen(false);
                }

                // Move Focus to next input
                setCurrentKey(index + 1);
                setTimeout(() => {
                    inputsRef.current[activeKeys[index + 1]]?.focus();
                }, 0);
            }
            // If NO matchedOption, we do NOT call e.preventDefault().
            // The dot will simply be added to the current input value via handleChange.
        }

        if (e.key === 'Backspace') {
            if (currentTypedValue.length === 0 && index > 0) {
                e.preventDefault();
                const prevKey = activeKeys[index - 1];
                const prevInput = inputsRef.current[prevKey];

                if (prevInput) {
                    setCurrentKey(index - 1);

                    // Determine correct options for the previous field
                    if (index - 1 === 0) {
                        // Going back to first field — always top-level options
                        setLocalOptions(options);
                        setOpen(true);
                    } else {
                        // Going back to a middle field — find parent's children
                        const prevPrevKey = activeKeys[index - 2];
                        const parentValue = values[prevPrevKey];
                        const parentOpt = findOptionById(options, parentValue);
                        const parentChildren = parentOpt?.children || [];

                        setLocalOptions(parentChildren);
                        setOpen(parentChildren.length > 0); // Only open if there are options
                    }

                    requestAnimationFrame(() => {
                        prevInput.focus();
                        const len = (labelMap[prevKey] || values[prevKey] || "").length;
                        prevInput.setSelectionRange(len, len);
                    });
                }
            }
        }
    };

    const findOptionById = (opts, id) => {
        for (const opt of opts) {
            if (String(opt[identifierKey]) === String(id)) return opt;
            if (opt.children) {
                const found = findOptionById(opt.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    const handleBoxClick = (e) => {
        // 1. If clicking an input directly
        if (e.target.tagName === 'INPUT') {
            const clickedField = Object.keys(inputsRef.current).find(
                key => inputsRef.current[key] === e.target
            );

            if (clickedField) {
                const index = activeKeys.indexOf(clickedField);
                setCurrentKey(index);

                // Logic to determine what options to show for this specific field
                if (index === 0) {
                    setLocalOptions(options); // Top level
                } else {
                    // Find parent selection to show correct children
                    const prevValue = values[activeKeys[index - 1]];
                    const parentOpt = findOptionById(options, prevValue); // Helper below
                    setLocalOptions(parentOpt?.children || []);
                }

                setOpen(true);
            }
            return;
        }

        // 2. If clicking the "white space" of the box
        // Focus the first empty field or the very last one
        const firstEmptyIndex = activeKeys.findIndex(key => !values[key]);
        const targetIndex = firstEmptyIndex === -1 ? activeKeys.length - 1 : firstEmptyIndex;

        setCurrentKey(targetIndex);
        inputsRef.current[activeKeys[targetIndex]]?.focus();
        setOpen(true);
    };

    const handleChange = (e, field) => {
        const value = e.target.value;
        const index = activeKeys.indexOf(field);

        let newValues = { ...values };
        let newLabelMap = { ...labelMap };

        newValues[field] = value;
        newLabelMap[field] = value;

        // Clear all subsequent fields
        for (let i = index + 1; i < activeKeys.length; i++) {
            const nextKey = activeKeys[i];
            newValues[nextKey] = '';
            newLabelMap[nextKey] = '';
        }

        setValues(newValues);
        setLabelMap(newLabelMap);
        onValueChange?.({ data: newValues, string: getRenderedString(newValues, newLabelMap) });

        // Determine correct options for current field
        if (index === 0) {
            setLocalOptions(options);
        } else {
            const prevKey = activeKeys[index - 1];
            const parentOpt = findOptionById(options, newValues[prevKey]);
            setLocalOptions(parentOpt?.children || []);
        }

        // Always open if there are options available, regardless of value length
        setOpen(localOptions.length > 0);
    };

    const handleSelect = (option, hasChildren) => {
        const field = activeKeys[currentKey];

        let newValues = { ...values };
        let newLabelMap = { ...labelMap };

        newValues[field] = option[identifierKey];
        newLabelMap[field] = option.name || option[identifierKey];

        if (currentKey === 0 && keys.length > 2 && option.renderKey === false) {
            newValues[keys[1]] = '';
            newLabelMap[keys[1]] = '';
        }

        // Clear subsequent fields
        for (let i = currentKey + 1; i < activeKeys.length; i++) {
            const keyToClear = activeKeys[i];
            newValues[keyToClear] = '';
            newLabelMap[keyToClear] = '';
        }

        setValues(newValues);
        setLabelMap(newLabelMap);
        onValueChange?.({ data: newValues, string: getRenderedString(newValues, newLabelMap) });

        const nextIndex = currentKey + 1;
        const nextKeyName = activeKeys[nextIndex];
        const children = option?.children || [];

        if (nextKeyName && children.length > 0) {
            // Has next field AND children — open dropdown with children
            setLocalOptions(children);
            setCurrentKey(nextIndex);
            setOpen(true);
            setTimeout(() => {
                inputsRef.current[nextKeyName]?.focus();
            }, 10);
        } else {
            // No children or no next field — always close
            setLocalOptions([]);
            setOpen(false);
            if (nextKeyName) {
                setCurrentKey(nextIndex);
                setTimeout(() => inputsRef.current[nextKeyName]?.focus(), 10);
            } else {
                inputsRef.current[field]?.focus();
            }
        }
    };

    const isEmpty = Object.values(values).every(val => val === '');

    return (
        <Box>
            {label && <Typography mb={1}>{label}</Typography>}
            <ClickAwayListener onClickAway={() => setOpen(false)}>
                <Box>
                    <Box
                        data-placeholder={placeholder}
                        ref={boxRef}
                        onClick={handleBoxClick}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            outline: '1px solid #bebebe',
                            outlineOffset: '-1px',
                            backgroundColor: '#ffffff',
                            height: 40,
                            px: 2,
                            gap: 0,
                            cursor: 'text',
                            '&:focus-within': {
                                outline: '2px solid #212636',
                                outlineOffset: '-2px'
                            },
                        }}
                        className={`rounded-md overflow-hidden w-full input-dropdown ${isEmpty ? 'is-empty' : ''}`}
                    >
                        {activeKeys.map((key, index) => {
                            if (index === 0 || values[activeKeys[index - 1]] !== '') {
                                // Prefer stored label name, fall back to raw value
                                const displayName = labelMap[key] || values[key] || '';

                                const showDot = index !== 0 && values[activeKeys[index - 1]] !== ''
                                    && (currentKey === index || values[key] !== '');

                                return (
                                    <React.Fragment key={key}>
                                        {showDot && <span>.</span>}
                                        <input
                                            ref={(el) => (inputsRef.current[key] = el)}
                                            value={displayName}
                                            onChange={(e) => handleChange(e, key)}
                                            onKeyDown={(e) => handleKeyDown(e, key)}
                                            style={{
                                                ...inputStyle,
                                                overflow: index === activeKeys.length - 1 ? 'hidden' : 'visible',
                                                textOverflow: index === activeKeys.length - 1 ? 'ellipsis' : 'clip',
                                                minWidth: index === activeKeys.length - 1 ? '100px' : '',
                                                flex: index === activeKeys.length - 1 ? 1 : undefined,
                                                resize: 'none'
                                            }}
                                            placeholder={index === activeKeys.length - 1 ? `${belongsTo?.[labelKey]}` : ''}
                                        />
                                        <span
                                            ref={(el) => (spanRef.current[key] = el)}
                                            style={{
                                                position: 'absolute',
                                                visibility: 'hidden',
                                                whiteSpace: 'pre',
                                                fontFamily: 'inherit',
                                                fontSize: 'inherit',
                                            }}
                                        />
                                    </React.Fragment>
                                )
                            }
                            return null
                        })}
                    </Box>

                    <Popper
                        open={open && localOptions.length > 0}
                        anchorEl={boxRef.current}
                        placement="bottom-start"
                        style={{ width: boxRef.current?.offsetWidth, zIndex: 1300 }}
                        modifiers={[
                            {
                                name: 'offset',
                                options: {
                                    offset: [0, 8],
                                },
                            },
                        ]}>

                        <Paper elevation={3} sx={{ maxHeight: 320, overflow: 'auto' }}>
                            <List>
                                {localOptions.map((option, index) => (
                                    <ListItemButton
                                        key={option[identifierKey] + index}
                                        onClick={() => handleSelect(option, !!option.children)}
                                    >
                                        <ListItemText primary={option.name} />
                                        {option.children && <ArrowForwardIos sx={{ fontSize: 12, ml: 1 }} />}
                                    </ListItemButton>
                                ))}
                            </List>
                        </Paper>

                    </Popper>
                </Box>
            </ClickAwayListener>
        </Box>
    )
}

const inputStyle = {
    border: 'none',
    outline: 'none',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    margin: 0
}

export default InputDropdown
