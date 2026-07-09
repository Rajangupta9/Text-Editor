// import React, { useEffect, useState } from 'react';
// import ToolbarButton from './ToolbarButton';
// import LinkIcon from '@mui/icons-material/Link';
// import DeleteIcon from '@mui/icons-material/Delete';
// import {
//     Menu,
//     Box,
//     TextField,
//     Button,
//     Select,
//     MenuItem,
//     FormControl,
//     Stack,
//     Typography,
//     IconButton
// } from '@mui/material';
// import { useProseContext } from '../ProseContext';
// import { applyFakeSelection, applyLink, removeLinkMark } from '../utils/Utils';
// import { TextSelection } from 'prosemirror-state';
// import { getLink } from '../utils/Active';

// const Link = () => {


//     const { editorView, editorState } = useProseContext();

//     const link = getLink(editorView);

//     const [anchorEl, setAnchorEl] = useState(null);
//     const [url, setUrl] = useState(link);
//     const [linkType, setLinkType] = useState('web');
//     const [error, setError] = useState('');


//     useEffect(() => {
//         if (!link) {
//             setUrl('');
//             setLinkType('web');
//             return;
//         }

//         let detectedType = 'web';
//         let rawUrl = link;

//         if (link.startsWith('mailto:')) {
//             detectedType = 'email';
//             rawUrl = link.replace('mailto:', '');
//         } else if (link.startsWith('tel:')) {
//             detectedType = 'mobile';
//             rawUrl = link.replace('tel:', '');
//         } else if (link.startsWith('https://') || link.startsWith('http://')) {
//             detectedType = 'web';
//             rawUrl = link
//         }
//         setLinkType(detectedType);
//         setUrl(rawUrl);
//     }, [link]);


//     const validateUrl = () => {
//         if (!url) return 'This field is required.';

//         if (linkType === 'web') {
//             try {
//                 const fullUrl = getPrefixedUrl().trim();

//                 const parsed = new URL(fullUrl);
//                 const hostname = parsed.hostname;

//                 // Check valid protocol
//                 if (!['http:', 'https:'].includes(parsed.protocol)) {
//                     return 'Invalid url.';
//                 }

//                 // Validate hostname (no IPs or localhost)
//                 const domainRegex = /^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/;

//                 if (!domainRegex.test(hostname)) {
//                     return 'Invalid url.';
//                 }
//             } catch {
//                 return 'Invalid url.';
//             }
//         } else if (linkType === 'email') {
//             const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//             if (!emailRegex.test(url.trim())) return 'Invalid email address.';
//         } else if (linkType === 'mobile') {
//             const phoneRegex = /^\+?\d{7,15}$/;
//             if (!phoneRegex.test(url.trim())) return 'Invalid phone number.';
//         }

//         return '';
//     };



//     const handleOpen = (event) => {
//         setAnchorEl(event.currentTarget);
//     };

//     const handleClose = () => {
//         setAnchorEl(null);
//         setUrl('');
//         setLinkType('web');
//         setError('')
//     };

//     const getPrefixedUrl = () => {
//         const trimmedUrl = url.trim();
//         if (linkType === 'email') {
//             return trimmedUrl.startsWith('mailto:') ? trimmedUrl : `mailto:${trimmedUrl}`;
//         }
//         if (linkType === 'mobile') {
//             return trimmedUrl.startsWith('tel:') ? trimmedUrl : `tel:${trimmedUrl}`;
//         }
//         if (linkType === 'web') {
//             return /^(https?:\/\/)/i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
//         }
//         return trimmedUrl;
//     };

//     const handleSubmit = () => {
//         const validationError = validateUrl();
//         if (validationError) {
//             setError(validationError);
//             return;
//         }

//         const state = editorView.current.state;
//         const dispatch = editorView.current.dispatch;

//         if (url) {
//             applyLink(getPrefixedUrl())(state, dispatch);

//             const { selection } = state;
//             const { from, to } = selection;
//             const view = editorView.current;

//             setTimeout(() => {
//                 view.focus();
//                 const newTr = view.state.tr.setSelection(
//                     TextSelection.create(view.state.doc, from, to)
//                 );
//                 view.dispatch(newTr);
//             }, 0);
//         }

//         handleClose();
//     };



//     const handleRemove = () => {
//         const state = editorView.current.state;
//         const dispatch = editorView.current.dispatch;
//         removeLinkMark()(state, dispatch)
//         handleClose();
//     };



//     return (
//         <>
//             <ToolbarButton onClick={handleOpen} active={Boolean(editorState.getLink)} title={"link"}>
//                 <LinkIcon />
//             </ToolbarButton>

//             <Menu
//                 anchorEl={anchorEl}
//                 open={Boolean(anchorEl)}
//                 onClose={handleClose}
//                 anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
//                 transformOrigin={{ vertical: 'top', horizontal: 'left' }}
//                 slotProps={{
//                     list: {
//                         autoFocusItem: false,
//                         onKeyDown: (e) => e.stopPropagation(),
//                         sx: { padding: 0 }
//                     }
//                 }}
//             >
//                 <Box sx={{ p: 2, width: 280 }}>
//                     <Stack spacing={1.5}>
//                         <Box>
//                             <Typography sx={{ mb: 0.5 }}>Type</Typography>
//                             <FormControl size="small" fullWidth>
//                                 <Select
//                                     value={linkType}
//                                     onChange={(e) => { setLinkType(e.target.value); setUrl('') }}
//                                 >
//                                     <MenuItem value="web">Web</MenuItem>
//                                     <MenuItem value="mobile">Mobile</MenuItem>
//                                     <MenuItem value="email">Email</MenuItem>
//                                 </Select>
//                             </FormControl>
//                         </Box>

//                         <Box>
//                             <Typography sx={{ mb: 0.5 }}>{linkType === 'web' ? 'Url' : linkType === 'mobile' ? 'Mobile' : 'Email'}</Typography>
//                             <TextField
//                                 size="small"
//                                 variant="outlined"
//                                 value={url || ''}
//                                 onChange={(e) => setUrl(e.target.value)}
//                                 fullWidth
//                                 error={Boolean(error)}
//                                 helperText={error}
//                                 type={linkType === 'mobile' ? 'number' : 'text'}
//                                 placeholder={
//                                     linkType === 'email'
//                                         ? 'Email address'
//                                         : linkType === 'mobile'
//                                             ? 'Phone number'
//                                             : 'https://example.com'
//                                 }
//                                 onClick={() => applyFakeSelection(editorView.current)}
//                                 sx={{ '& .MuiOutlinedInput-root input': { textAlign: 'left', px: '12px' } }}
//                             />

//                         </Box>

//                         <Stack direction="row" justifyContent="space-between" alignItems="center" mt={1}>
//                             <IconButton onClick={handleRemove}>
//                                 <DeleteIcon fontSize="small" />
//                             </IconButton>

//                             <Button
//                                 variant="contained"
//                                 onClick={handleSubmit}
//                                 disabled={!url}
//                                 disableElevation
//                                 sx={{ bgcolor: '#000000' }}
//                             >
//                                 Done
//                             </Button>


//                         </Stack>
//                     </Stack>
//                 </Box>
//             </Menu >
//         </>
//     );
// };

// export default Link;


import React, { useEffect, useState } from 'react';
import ToolbarButton from './ToolbarButton';
import LinkIcon from '@mui/icons-material/Link';
import DeleteIcon from '@mui/icons-material/Delete';
import {
    Popover,
    Box,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    Stack,
    Typography,
    IconButton
} from '@mui/material';
import { useProseContext } from '../ProseContext';
import { applyFakeSelection, applyLink, removeLinkMark } from '../utils/Utils';
import { TextSelection } from 'prosemirror-state';
import { getLink } from '../utils/Active';

const Link = () => {
    const { editorView, editorState } = useProseContext();

    const link = getLink(editorView);

    const [anchorEl, setAnchorEl] = useState(null);
    const [url, setUrl] = useState(link);
    const [linkType, setLinkType] = useState('web');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!link) {
            setUrl('');
            setLinkType('web');
            return;
        }

        let detectedType = 'web';
        let rawUrl = link;

        if (link.startsWith('mailto:')) {
            detectedType = 'email';
            rawUrl = link.replace('mailto:', '');
        } else if (link.startsWith('tel:')) {
            detectedType = 'mobile';
            rawUrl = link.replace('tel:', '');
        }

        setLinkType(detectedType);
        setUrl(rawUrl);
    }, [link]);

    const validateUrl = () => {
        if (!url) return 'This field is required.';

        if (linkType === 'web') {
            try {
                const fullUrl = getPrefixedUrl().trim();
                const parsed = new URL(fullUrl);

                if (!['http:', 'https:'].includes(parsed.protocol)) {
                    return 'Invalid url.';
                }

                const domainRegex = /^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/;
                if (!domainRegex.test(parsed.hostname)) {
                    return 'Invalid url.';
                }
            } catch {
                return 'Invalid url.';
            }
        }

        if (linkType === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(url.trim())) return 'Invalid email address.';
        }

        if (linkType === 'mobile') {
            const phoneRegex = /^\+?\d{7,15}$/;
            if (!phoneRegex.test(url.trim())) return 'Invalid phone number.';
        }

        return '';
    };

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setUrl('');
        setLinkType('web');
        setError('');
    };

    const getPrefixedUrl = () => {
        const trimmedUrl = url.trim();
        if (linkType === 'email') return `mailto:${trimmedUrl}`;
        if (linkType === 'mobile') return `tel:${trimmedUrl}`;
        if (linkType === 'web') {
            return /^(https?:\/\/)/i.test(trimmedUrl)
                ? trimmedUrl
                : `https://${trimmedUrl}`;
        }
        return trimmedUrl;
    };

    const handleSubmit = () => {
        const validationError = validateUrl();
        if (validationError) {
            setError(validationError);
            return;
        }

        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;

        applyLink(getPrefixedUrl())(state, dispatch);

        const { from, to } = state.selection;
        const view = editorView.current;

        setTimeout(() => {
            view.focus();
            view.dispatch(
                view.state.tr.setSelection(
                    TextSelection.create(view.state.doc, from, to)
                )
            );
        }, 0);

        handleClose();
    };

    const handleRemove = () => {
        const state = editorView.current.state;
        const dispatch = editorView.current.dispatch;
        removeLinkMark()(state, dispatch);
        handleClose();
    };

    return (
        <>
            <ToolbarButton
                onClick={handleOpen}
                active={Boolean(editorState.getLink)}
                title="link"
            >
                <LinkIcon />
            </ToolbarButton>

            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{
                    sx: { p: 0 },
                    onKeyDown: (e) => e.stopPropagation()
                }}
            >
                <Box sx={{ p: 2, width: 280 }}>
                    <Stack spacing={1.5}>
                        <Box>
                            <Typography sx={{ mb: 0.5 }}>Type</Typography>
                            <FormControl size="small" fullWidth>
                                <Select
                                    value={linkType}
                                    onChange={(e) => {
                                        setLinkType(e.target.value);
                                        setUrl('');
                                    }}
                                >
                                    <MenuItem value="web">Web</MenuItem>
                                    <MenuItem value="mobile">Mobile</MenuItem>
                                    <MenuItem value="email">Email</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        <Box>
                            <Typography sx={{ mb: 0.5 }}>
                                {linkType === 'web'
                                    ? 'Url'
                                    : linkType === 'mobile'
                                        ? 'Mobile'
                                        : 'Email'}
                            </Typography>

                            <TextField
                                value={url || ''}
                                onChange={(e) => setUrl(e.target.value)}
                                fullWidth
                                error={Boolean(error)}
                                helperText={error}
                                type={linkType === 'mobile' ? 'number' : 'text'}
                                placeholder={
                                    linkType === 'email'
                                        ? 'Email address'
                                        : linkType === 'mobile'
                                            ? 'Phone number'
                                            : 'https://example.com'
                                }
                                onClick={() =>
                                    applyFakeSelection(editorView.current)
                                }
                            />
                        </Box>

                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            mt={1}
                        >
                            <IconButton onClick={handleRemove}>
                                <DeleteIcon fontSize="small" />
                            </IconButton>

                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={!url}
                                disableElevation
                                sx={{ bgcolor: '#000' }}
                            >
                                Done
                            </Button>
                        </Stack>
                    </Stack>
                </Box>
            </Popover>
        </>
    );
};

export default Link;
