const SIZE_OPTIONS = [
    { label: 'Small', value: 'small' },
    { label: 'Best fit', value: 'bestFit' },
    { label: 'Original', value: 'original' },
];

export default function ImageNodeView(node, view, getPos) {
    let currentNode = node;

    const wrapper = document.createElement('span');
    wrapper.contentEditable = 'false';
    applyWrapperStyle(wrapper);

    const img = document.createElement('img');
    img.src = node.attrs.src || '';
    if (node.attrs.alt) img.alt = node.attrs.alt;
    if (node.attrs.title) img.title = node.attrs.title;
    applyImageStyle(img, node.attrs.sizeMode, node.attrs.width);

    img.addEventListener('error', () => {
        img.style.cssText = 'display:block;min-width:80px;min-height:80px;outline:2px dashed #cccccc;';
        if (!img.alt) img.alt = 'Image failed to load';
    });

    const toolbar = buildToolbar(node.attrs.sizeMode);

    SIZE_OPTIONS.forEach(({ value }) => {
        const btn = toolbar.querySelector(`[data-size="${value}"]`);
        if (!btn) return;

        btn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const pos = getPos();
            if (pos == null) return;

            const latestAttrs = view.state.doc.nodeAt(pos)?.attrs || currentNode.attrs;
            const { naturalWidth, naturalHeight } = latestAttrs;
            const { newWidth, newHeight } = computeDisplaySize(value, naturalWidth, naturalHeight);

            const tr = view.state.tr.setNodeMarkup(pos, null, {
                ...latestAttrs,
                sizeMode: value,
                width: newWidth,
                height: newHeight,
            });
            view.dispatch(tr);
        });
    });

    wrapper.appendChild(img);
    wrapper.appendChild(toolbar);

    const adjustToolbarPosition = () => {
        // Reset to default centered position first
        toolbar.style.left = '50%';
        toolbar.style.right = 'auto';
        toolbar.style.transform = 'translateX(-50%)';

        requestAnimationFrame(() => {
            const toolbarRect = toolbar.getBoundingClientRect();
            const editorRect = view.dom.getBoundingClientRect();
            const wrapperRect = wrapper.getBoundingClientRect();

            if (toolbarRect.left < editorRect.left) {
                // Overflowing left - anchor to left edge of editor
                const shift = editorRect.left - wrapperRect.left;
                toolbar.style.left = `${Math.max(0, shift)}px`;
                toolbar.style.transform = 'none';
            } else if (toolbarRect.right > editorRect.right) {
                // Overflowing right - anchor to right edge of editor
                const shift = wrapperRect.right - editorRect.right;
                toolbar.style.right = `${Math.max(0, shift)}px`;
                toolbar.style.left = 'auto';
                toolbar.style.transform = 'none';
            }
        });
    };

    const showToolbar = (e) => {
        e.stopPropagation();
        toolbar.style.display = 'flex';
        adjustToolbarPosition();
    };

    const hideToolbar = (e) => {
        if (!wrapper.contains(e.target)) {
            toolbar.style.display = 'none';
        }
    };

    img.addEventListener('click', showToolbar);
    document.addEventListener('mousedown', hideToolbar);

    img.addEventListener('load', () => {
        const loadedWidth = img.naturalWidth
        const loadedHeight = img.naturalHeight

        if (!loadedWidth || !loadedHeight) return

        const pos = getPos()
        if (pos == null) return

        const latestAttrs = view.state.doc.nodeAt(pos)?.attrs || currentNode.attrs

        // already has dimensions, no need to update
        if (latestAttrs.naturalWidth && latestAttrs.naturalHeight) return

        const { newWidth, newHeight } = computeDisplaySize(
            latestAttrs.sizeMode || 'bestFit',
            loadedWidth,
            loadedHeight
        )

        const tr = view.state.tr.setNodeMarkup(pos, null, {
            ...latestAttrs,
            naturalWidth: loadedWidth,
            naturalHeight: loadedHeight,
            width: newWidth,
            height: newHeight,
        })
        view.dispatch(tr)
    })

    return {
        dom: wrapper,

        update(updatedNode) {
            if (updatedNode.type !== currentNode.type) return false;
            currentNode = updatedNode;

            img.src = updatedNode.attrs.src || '';
            if (updatedNode.attrs.alt != null) img.alt = updatedNode.attrs.alt;

            applyWrapperStyle(wrapper);
            applyImageStyle(img, updatedNode.attrs.sizeMode, updatedNode.attrs.width);
            updateToolbarActiveState(toolbar, updatedNode.attrs.sizeMode);

            return true;
        },

        destroy() {
            document.removeEventListener('mousedown', hideToolbar);
        },
    };
}

function computeDisplaySize(sizeMode, naturalWidth, naturalHeight) {
    if (!naturalWidth || !naturalHeight) {
        return { newWidth: null, newHeight: null };
    }

    const aspectRatio = naturalHeight / naturalWidth;
    let newWidth;

    switch (sizeMode) {
        case 'small':
            newWidth = Math.max(80, Math.round(naturalWidth * 0.25));
            newWidth = Math.min(newWidth, naturalWidth);
            break;
        case 'original':
            newWidth = naturalWidth;
            break;
        case 'bestFit':
        default:
            newWidth = Math.min(naturalWidth, 600);
            break;
    }

    return { newWidth, newHeight: Math.round(newWidth * aspectRatio) };
}

function buildToolbar(activeSizeMode) {
    const toolbar = document.createElement('div');
    toolbar.style.cssText = [
        'position:absolute',
        'bottom:8px',
        'left:50%',
        'transform:translateX(-50%)',
        'background:#ffffff',
        'border:1px solid #e0e0e0',
        'border-radius:6px',
        'box-shadow:0 2px 8px rgba(0,0,0,0.15)',
        'display:none',
        'align-items:center',
        'gap:2px',
        'padding:3px',
        'z-index:100',
        'white-space:nowrap',
        'user-select:none',
        '-webkit-user-select:none',
    ].join(';');

    SIZE_OPTIONS.forEach(({ label, value }) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.type = 'button';
        btn.dataset.size = value;
        applyButtonStyle(btn, value === activeSizeMode);
        toolbar.appendChild(btn);
    });

    return toolbar;
}

function applyWrapperStyle(wrapper) {
    wrapper.style.cssText = 'display:inline-block;position:relative;vertical-align:bottom;max-width:100%;';
}

function applyImageStyle(img, sizeMode, width) {
    if (width) {
        const maxWidth = sizeMode === 'original' ? 'none' : '100%';
        img.style.cssText = `width:${width}px;height:auto;max-width:${maxWidth};display:block;`;
    } else {
        switch (sizeMode) {
            case 'original':
                img.style.cssText = 'width:auto;max-width:none;height:auto;display:block;';
                break;
            default:
                img.style.cssText = 'max-width:100%;width:auto;height:auto;display:block;';
                break;
        }
    }
}

function applyButtonStyle(btn, isActive) {
    btn.style.cssText = [
        'border:none',
        `background:${isActive ? '#EDE9FE' : 'transparent'}`,
        `color:${isActive ? '#6D28D9' : '#333333'}`,
        'border-radius:4px',
        'padding:3px 10px',
        'font-size:12px',
        'cursor:pointer',
        `font-weight:${isActive ? 600 : 400}`,
        'font-family:inherit',
        'line-height:1.5',
    ].join(';');
}

function updateToolbarActiveState(toolbar, activeSizeMode) {
    SIZE_OPTIONS.forEach(({ value }) => {
        const btn = toolbar.querySelector(`[data-size="${value}"]`);
        if (btn) applyButtonStyle(btn, value === activeSizeMode);
    });
}