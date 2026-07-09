// import React from 'react';
// import { Menu, MenuItem } from '@mui/material';

// const MentionDropdown = ({ position, mentions, query = '', onSelect, onClose }) => {
//     const open = Boolean(position);

//     const filteredMentions = mentions.filter((mention) =>
//         mention.toLowerCase().includes(query.toLowerCase())
//     );

//     const handleSelect = (mention) => {
//         onSelect(mention);
//         onClose();
//     };

//     return (
//         <Menu
//             open={open}
//             anchorReference="anchorPosition"
//             anchorPosition={{ top: position.top + 30, left: position.left }}
//             onClose={onClose}
//             sx={{
//                 '& .MuiPaper-root': {
//                     width: 250,
//                     padding: 0,
//                 },
//                 '& .MuiList-root': {
//                     maxHeight: 250,
//                     padding: 1
//                 },
//                 '& .MuiButtonBase-root': {
//                     borderRadius: '4px',
//                     height: 40
//                 },
//             }}
//             variant='menu'
//             disableAutoFocusItem
//             disableEnforceFocus
//         >
//             {filteredMentions.length > 0 ? (
//                 filteredMentions.map((mention, index) => (
//                     <MenuItem
//                         key={index}
//                         onClick={() => handleSelect(mention)}
//                         style={{ cursor: 'pointer' }}
//                     >
//                         {mention}
//                     </MenuItem>
//                 ))
//             ) : (
//                 <MenuItem disabled>No results found</MenuItem>
//             )}
//         </Menu>
//     );
// };

// export default MentionDropdown;


const MentionDropdown = ({ position, mentions, query = '', onSelect, onClose }) => {
    if (!position) return null;

    const filteredMentions = mentions.filter((mention) =>
        mention.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div
            style={{
                position: 'absolute',
                top: position.top + 30,
                left: position.left,
                width: 250,
                maxHeight: 250,
                overflowY: 'auto',
                backgroundColor: 'white',
                border: '1px solid #ccc',
                borderRadius: 4,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                zIndex: 1000,
            }}
            onMouseLeave={onClose}
        >
            <ul style={{ listStyle: 'none', margin: 0, padding: '4px 0' }}>
                {filteredMentions.length > 0 ? (
                    filteredMentions.map((mention, index) => (
                        <li
                            key={index}
                            onClick={() => onSelect(mention)}
                            style={{
                                padding: '8px 12px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #eee',
                            }}
                            onMouseDown={e => e.preventDefault()} // prevent editor losing focus on click
                        >
                            {mention}
                        </li>
                    ))
                ) : (
                    <li
                        style={{
                            padding: '8px 12px',
                            color: '#999',
                            cursor: 'default',
                        }}
                    >
                        No results found
                    </li>
                )}
            </ul>
        </div>
    );
};

export default MentionDropdown;
