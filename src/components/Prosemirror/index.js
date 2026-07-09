import React, { useState } from 'react'
import { ProseProvider, Toolbar, ProseMirrorEditor } from '../../index'
import {
    KeyboardArrowDown,
    CheckCircleOutlined,
    CloudDoneOutlined,
    GroupAddOutlined,
    EditOutlined,
    PaletteOutlined,
    GridViewOutlined,
    DataObjectOutlined,
    ImageOutlined,
    CodeOutlined,
    HistoryOutlined,
    DarkModeOutlined,
    LightModeOutlined,
} from '@mui/icons-material'
import 'prosemirror-view/style/prosemirror.css';
import MentionDropdown from './components/MentionDropdown';

const initialData = {
    type: 'doc',
    content: [
        {
            type: 'heading',
            attrs: { level: 1 },
            content: [
                { type: 'text', marks: [{ type: 'strong' }], text: 'Welcome to Inkora Editor' },
            ],
        },
        {
            type: 'paragraph',
            attrs: { textAlign: 'left', lineHeight: 1.5, class: 'paragraph' },
            content: [
                {
                    type: 'text',
                    marks: [{ type: 'textColor', attrs: { color: '#6E6A80' } }],
                    text: 'This is a modern, lightweight and powerful rich text editor.',
                },
            ],
        },
        {
            type: 'paragraph',
            attrs: { textAlign: 'left', lineHeight: 1.5, class: 'paragraph' },
            content: [
                { type: 'text', text: 'You can format your text, add images, lists, links, variables and much more.' },
            ],
        },
        {
            type: 'heading',
            attrs: { level: 2 },
            content: [
                { type: 'text', marks: [{ type: 'strong' }], text: 'Key Features' },
            ],
        },
        {
            type: 'bullet_list',
            attrs: {},
            content: [
                'Clean, minimal and beautiful UI',
                'Powerful formatting options',
                'Developer friendly',
                'Lightweight and fast',
            ].map(text => ({
                type: 'list_item',
                content: [
                    {
                        type: 'paragraph',
                        attrs: { textAlign: 'left', lineHeight: 1.5, class: 'paragraph' },
                        content: [{ type: 'text', text }],
                    },
                ],
            })),
        },
    ],
}

const PRIMARY_TOOLBAR = [
    'fontFamily',
    'fontSize',
    'divider',
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'divider',
    'color',
    'divider',
    'alignment',
    'list',
    'divider',
    'lineHeight',
    'letterSpacing',
    'divider',
    'link',
    'image',
]

const SECONDARY_TOOLBAR = [
    'typography',
    'divider',
    'subscript',
    'superscript',
    'divider',
    'uppercase',
    'lowercase',
    'divider',
    'variable',
    'divider',
    'reset',
]

const SIDEBAR_ITEMS = [
    { label: 'Write', icon: <EditOutlined /> },
    { label: 'Styles', icon: <PaletteOutlined /> },
    { label: 'Templates', icon: <GridViewOutlined /> },
    { label: 'Snippets', icon: <DataObjectOutlined /> },
    { label: 'Assets', icon: <ImageOutlined /> },
    { label: 'Variables', icon: <CodeOutlined /> },
    { label: 'History', icon: <HistoryOutlined /> },
]

const InkoraLogo = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#6D28D9" />
        <path d="M32 12c7 9.5 12 16.8 12 23a12 12 0 1 1-24 0c0-6.2 5-13.5 12-23z" fill="#ffffff" />
        <circle cx="36.5" cy="37.5" r="4" fill="#6D28D9" opacity="0.35" />
    </svg>
)

const extractText = (node) => {
    if (!node) return '';
    if (node.type === 'text') return node.text || '';
    return (node.content || []).map(extractText).join(' ');
}

const computeStats = (docJson) => {
    // strip zero-width spaces the editor uses as cursor anchors
    const text = extractText(docJson).replace(new RegExp('\\u200b', 'g'), ' ');
    const words = (text.match(/\S+/g) || []).length;
    const chars = text.replace(/\s/g, '').length;
    return { words, chars };
}

const mentionList = [
    "Liam", "Noah", "Oliver", "Theodore", "James", "Henry", "Mateo", "Elijah", "Lucas", "William",
    "Michael", "Daniel", "Matthew", "John", "Thomas", "OliverG", "George", "Arthur", "Harry",
    "Olivia", "Emma", "Amelia", "Charlotte", "Mia", "Sophia", "Isabella", "Evelyn", "Ava",
    "Eloise", "Nora", "Myla", "Rosa", "Athena", "Austin", "Nathan", "Vinnie", "Yahya"
]

function getImageUrl(imageFile) {
    return new Promise((resolve, reject) => {
        if (!imageFile || !(imageFile instanceof File)) {
            reject("Invalid image file");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => resolve({ url: reader.result });
        reader.onerror = () => reject("Failed to read image file");
        reader.readAsDataURL(imageFile);
    });
}

const Editor = () => {
    const [activeEditor, setActiveEditor] = useState(null)
    const [activeSection, setActiveSection] = useState('Write')
    const [stats, setStats] = useState(() => computeStats(initialData))
    const [saved, setSaved] = useState(true)
    const [dark, setDark] = useState(false)
    const [copied, setCopied] = useState(false)

    const handleChange = (data) => {
        setStats(computeStats(data.json))
        setSaved(true)
    }

    const toggleTheme = () => {
        const next = !dark
        setDark(next)
        document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light')
    }

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch { /* clipboard unavailable */ }
    }

    const readingTime = Math.max(1, Math.ceil(stats.words / 200))

    return (
        <div className="ink-app">
            <ProseProvider
                editorView={activeEditor}
                setEditorView={setActiveEditor}
            >
                <header className="ink-header">
                    <div className="ink-brand">
                        <InkoraLogo />
                        <span>Inkora</span>
                    </div>

                    <div className="ink-doc-meta">
                        <span className="ink-doc-title">
                            Untitled Document <KeyboardArrowDown fontSize="small" />
                        </span>
                        {saved && (
                            <span className="ink-saved-hint">
                                Saved just now <CheckCircleOutlined sx={{ fontSize: 15 }} />
                            </span>
                        )}
                    </div>

                    <div className="ink-header-right">
                        <div className="ink-header-history" onMouseDown={(e) => e.preventDefault()}>
                            <Toolbar toolbarItems={['undo', 'redo']} />
                        </div>
                        <span className="ink-cloud-ok"><CloudDoneOutlined fontSize="small" /></span>
                        <button className="ink-share-btn" onClick={handleShare}>
                            <GroupAddOutlined sx={{ fontSize: 17 }} />
                            {copied ? 'Link copied!' : 'Share'}
                        </button>
                        <span className="ink-avatar">RG</span>
                    </div>
                </header>

                <div className="ink-toolbar-row" onMouseDown={(e) => e.preventDefault()}>
                    <Toolbar toolbarItems={PRIMARY_TOOLBAR} imageUploadFn={getImageUrl} />
                </div>
                <div className="ink-toolbar-row" onMouseDown={(e) => e.preventDefault()}>
                    <Toolbar toolbarItems={SECONDARY_TOOLBAR} />
                </div>

                <div className="ink-body">
                    <nav className="ink-sidebar">
                        {SIDEBAR_ITEMS.map(({ label, icon }) => (
                            <button
                                key={label}
                                className={`ink-side-item${activeSection === label ? ' active' : ''}`}
                                onClick={() => setActiveSection(label)}
                            >
                                {icon}
                                {label}
                            </button>
                        ))}
                    </nav>

                    <main className="ink-editor-wrap">
                        <div className="ink-editor-card">
                            <ProseMirrorEditor
                                style={{ padding: '40px', minHeight: '420px' }}
                                enableHistory={true}
                                autoFocus={true}
                                startingTag={'p'}
                                placeholder={'Type here...'}
                                initialData={initialData}
                                onChange={handleChange}
                                mentionList={mentionList}
                                MentionComponent={MentionDropdown}
                            />
                            <div className="ink-card-stats">
                                {stats.words.toLocaleString()} words · {stats.chars.toLocaleString()} characters
                            </div>
                        </div>
                    </main>
                </div>

                <footer className="ink-statusbar">
                    <span>Words: <strong>{stats.words.toLocaleString()}</strong></span>
                    <span>Characters: <strong>{stats.chars.toLocaleString()}</strong></span>
                    <span>Reading Time: <strong>{readingTime} min</strong></span>
                    <span className="ink-autosaved">
                        Auto-saved <CheckCircleOutlined sx={{ fontSize: 15 }} />
                    </span>
                    <button className="ink-theme-toggle" onClick={toggleTheme} title="Toggle theme">
                        {dark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
                    </button>
                </footer>
            </ProseProvider>
        </div>
    )
}

export default Editor
