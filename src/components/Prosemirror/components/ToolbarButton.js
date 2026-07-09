import React from 'react';
import { Button, Tooltip } from '@mui/material';

const ToolbarButton = ({ title, children, onClick, active, padding = '12px' }) => {

    return (
        <Tooltip arrow title={title}>
            <Button
                onClick={onClick}
                sx={{
                    color: active ? '#6D28D9' : '',
                    backgroundColor: active ? '#EDE9FE' : '',
                    padding: padding,
                    minWidth: 0,
                    minHeight: 0,
                    width: 32,
                    height: 32,
                    borderRadius: '6px',
                    '& svg': {
                        fontSize: '18px',
                    },
                    textTransform: 'none',
                    flexShrink: 0
                }}
            >
                {children}
            </Button>
        </Tooltip>
    );
};


export default ToolbarButton;