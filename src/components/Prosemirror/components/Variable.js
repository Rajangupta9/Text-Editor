// src/components/Prosemirror/components/Variable.js
import React, { useMemo, useState } from 'react';
import ToolbarButton from './ToolbarButton';
import {
    Popover,
    Box,
    Typography,
    IconButton,
    Divider,
    ToggleButtonGroup,
    TextField,
    ToggleButton,
    Button,
} from '@mui/material';
import DataObjectIcon from '@mui/icons-material/DataObject';
import { useProseContext } from '../ProseContext';
import { Close } from '@mui/icons-material';
import InputDropdown from './EditableDivInput/InputDropDown';



const alignmentObjList = [
    { label: 'As typed', value: 'typed', },
    { label: 'Ag', value: 'title' },
    { label: 'AG', value: 'upper' },
    { label: 'ag', value: 'lower' }
];



const Variable = ({variableOptions}) => {
    const { editorView } = useProseContext();
    const [anchorEl, setAnchorEl] = useState(null);

    const [selectedVariable, setSelectedVariable] = useState(null);
    const [defaultText, setDefaultText] = useState('');
    const [capitalization, setCapitalization] = useState({});

    const handleOpenMenu = (e) => {
        setAnchorEl(e.currentTarget);
    };

    const handleCloseMenu = () => {
        setAnchorEl(null);
    };

    const handleInsert = (variableKey, data) => {

        let variable = `${data.source}.${data.key}.${data.value}`;

        let parts = [];

        if (defaultText?.trim()) {
            parts.push(`default:${defaultText.trim()}`);
        }

        if (capitalization?.value) {
            parts.push(capitalization.value);
        }

        const suffix = parts.length ? `|${parts.join('|')}` : '';
        const finalText = `*|${variableKey}${suffix}|*`;

        const insertVariableNode = (view, value, variable) => {
            const { state, dispatch } = view;
            const { from, to } = state.selection;

            const node = state.schema.nodes.variable.create({
                value,
                variable
            });
            const tr = state.tr.replaceRangeWith(from, to, node);
            dispatch(tr.scrollIntoView());
        };

        if (editorView?.current) {
            const view = editorView.current;
            insertVariableNode(view, finalText, variable);
            setTimeout(() => view.focus(), 0);
        }

        handleCloseMenu();
    };

    
    const variables = useMemo(() => ([
        {
            id: 1,
            name: 'Request',
            key: 'request',
            children: [
                { id: '1.1', name: 'Header', key: 'header', children: false, },
                { id: '1.2', name: 'Body', key: 'body', children: false },
            ],
            renderKey: true
        },
    ]), [])
    
    const defaultVariables = variableOptions ?? variables

    return (
        <>
            <ToolbarButton onClick={handleOpenMenu} title="Variables">
                <DataObjectIcon />
            </ToolbarButton>
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleCloseMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Box sx={{ width: 400 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            px: 2, py: 0.5
                        }}
                    >
                        <Typography variant='h5'>Add variable</Typography>
                        <IconButton onClick={handleCloseMenu}>
                            <Close />
                        </IconButton>
                    </Box>
                    <Divider />
                    <Box
                        sx={{
                            p: 3,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1
                        }}
                    >
                        <InputDropdown
                            belongsTo={{ name: 'value' }}
                            label={"Value"}
                            options={defaultVariables}
                            keys={['source', 'key', 'value']}
                            identifierKey="key"
                            labelKey='name'
                            placeholder='Enter value'
                            onValueChange={({ data, string }) => {
                                setSelectedVariable({ data, string });
                            }}
                        />
                        <Box>
                            <Typography variant="body1">Default Text</Typography>
                            <Typography variant="caption">Display if there&apos;s no value for the property.</Typography>
                            <TextField
                                placeholder='For Example, "User"' sx={{ mt: '6px' }}
                                fullWidth
                                value={defaultText}
                                onChange={(e) => setDefaultText(e.target.value)}
                            />

                            <Typography variant="body1" sx={{ mt: 2 }}>Capitalization</Typography>
                            <ToggleButtonGroup
                                exclusive
                                size="small"
                                fullWidth
                                aria-label="text alignment"
                                value={capitalization}
                                onChange={(e, val) => setCapitalization(val)}
                            >
                                {
                                    alignmentObjList.map((item, i) => (
                                        <ToggleButton key={i} value={item} aria-label={item} sx={{ textTransform: 'unset' }}>
                                            {item.label}
                                        </ToggleButton>
                                    ))
                                }
                            </ToggleButtonGroup>
                            <Button
                                variant='contained'
                                fullWidth
                                sx={{ mt: 3 }}
                                onClick={() => {
                                    if (selectedVariable) {
                                        handleInsert(selectedVariable.string, selectedVariable.data);
                                    }
                                }}
                            >
                                Insert
                            </Button>
                        </Box>
                    </Box>
                </Box>

            </Popover>
        </>
    );
};

export default Variable;