import { Schema } from 'prosemirror-model';
import { Plugin } from 'prosemirror-state';
import { detectSizeMode } from './Utils';

// custom
const uppercaseMark = {
    parseDOM: [
        {
            style: 'text-transform',
            getAttrs: value => value === 'uppercase' && null
        }
    ],
    toDOM: () => ['span', { style: 'text-transform: uppercase;' }, 0],
};

const lowercaseMark = {
    parseDOM: [
        {
            style: 'text-transform',
            getAttrs: value => value === 'lowercase' && null
        }
    ],
    toDOM: () => ['span', { style: 'text-transform: lowercase;' }, 0],
};

const fontSizeMark = {
    attrs: {
        size: { default: null },
    },
    parseDOM: [
        {
            style: 'font-size',
            getAttrs: value => {
                // Keep the value as-is if it contains a known unit
                const hasUnit = /[a-z%]+$/i.test(value);
                return { size: hasUnit ? value : `${value}px` };
            },
        },
    ],
    toDOM(mark) {
        let { size } = mark.attrs;

        // If size doesn't contain unit, append 'px'
        if (size && !/[a-z%]+$/i.test(size)) {
            size += 'px';
        }

        return ['span', { style: `font-size: ${size}` }, 0];
    },
};


const fontFamilyMark = {
    attrs: {
        fontFamily: { default: null },
    },
    parseDOM: [
        {
            style: 'font-family',
            getAttrs: value => {
                return { fontFamily: value };
            },
        },
    ],
    toDOM(mark) {
        const { fontFamily } = mark.attrs;
        return ['span', { style: `font-family: ${fontFamily || 'inherit'}` }, 0];
    },
};

const linkMark = {
    attrs: {
        href: {},
        title: { default: null },
    },
    inclusive: false,
    parseDOM: [
        {
            tag: "a[href]",
            getAttrs(dom) {
                return {
                    href: dom.getAttribute("href"),
                    title: dom.getAttribute("title"),
                };
            },
        },
    ],
    toDOM(mark) {
        let { href, title } = mark.attrs;
        return ["a", { href, title, style: 'text-decoration:none; cursor:pointer;', target: '_blank' }, 0];
    },
};

const letterSpacingMark = {
    attrs: {
        spacing: {},
    },
    parseDOM: [
        {
            style: 'letter-spacing',
            getAttrs: value => ({ spacing: value }),
        },
    ],
    toDOM(mark) {
        return ['span', { style: `letter-spacing: ${mark.attrs.spacing}`, }, 0];
    },
};

const textColorMark = {
    attrs: { color: {} },
    parseDOM: [{ style: 'color', getAttrs: value => ({ color: value }) }],
    toDOM: mark => ['span', { style: `color: ${mark.attrs.color}`, }, 0],
};

const underlineMark = {
    parseDOM: [
        {
            style: 'text-decoration',
            getAttrs: value => value.includes('underline') ? null : false
        }
    ],
    toDOM() {
        return ['span', { style: 'text-decoration: underline' }, 0];
    }
};



const backgroundColorMark = {
    attrs: { background: {} },
    parseDOM: [{ style: 'background-color', getAttrs: value => ({ background: value }) }],
    toDOM: mark => ['span', { style: `background-color: ${mark.attrs.background}`, }, 0],
};


const hard_break = {
    inline: true,
    group: 'inline',
    selectable: false,
    parseDOM: [{ tag: 'br' }],
    toDOM() {
        return ['br'];
    },
}

// const paragraphNodeSpec = {
//     content: 'inline*',
//     group: 'block',
//     attrs: {
//         textAlign: { default: 'left' },
//         lineHeight: { default: null },
//         fontSize: { default: null },
//         fontWeight: { default: null }, // re-enabled
//     },
//     parseDOM: [{
//         tag: 'p',
//         getAttrs: dom => ({
//             textAlign: dom.style.textAlign || 'left',
//             lineHeight: dom.style.lineHeight || null,
//             fontSize: dom.style.fontSize || null,
//             fontWeight: dom.style.fontWeight || null,
//         }),
//     }],
//     toDOM(node) {
//         const { textAlign, lineHeight, fontSize, fontWeight } = node.attrs;

//         const style = [
//             `text-align: ${textAlign}`,
//             lineHeight ? `line-height: ${lineHeight}` : '',
//             fontSize ? `font-size: ${fontSize}` : '',
//             'word-break:break-word;'
//         ].filter(Boolean).join('; ');

//         const baseAttrs = style ? { style } : {};

//         // Decide whether to wrap content in <strong>
//         const shouldWrapInStrong = fontWeight && ['bold', '700', '800', '900'].includes(fontWeight.toString());

//         if (shouldWrapInStrong) {
//             return ['p', baseAttrs, ['strong', 0]];
//         }

//         return ['p', baseAttrs, 0];
//     }
// };

const paragraphNodeSpec = {
    content: 'inline*',
    group: 'block',
    attrs: {
        textAlign: { default: null },
        lineHeight: { default: 1.5 },
        class: { default: '' },
    },
    parseDOM: [{
        tag: 'p',
        getAttrs: dom => ({
            textAlign: dom.style.textAlign || null,
            lineHeight: dom.style.lineHeight || null,
            class: dom.className || '',  // Get class from the DOM element
        }),
    }],
    toDOM(node) {
        const { textAlign, lineHeight, fontWeight, class: className } = node.attrs;
        const style = [
            lineHeight ? `line-height: ${lineHeight}` : '',
            textAlign ? `text-align :${textAlign}` : '',
            'word-break:break-word;',
        ].filter(Boolean).join('; ');

        const baseAttrs = {
            style: style || undefined,
            class: className || 'paragraph',
        };

        const shouldWrapInStrong = fontWeight && ['bold', '700', '800', '900'].includes(fontWeight.toString());

        return shouldWrapInStrong
            ? ['p', baseAttrs, ['strong', 0]]
            : ['p', baseAttrs, 0];
    }
};



const headingNodeSpec = {
    attrs: {
        level: { default: 1 },
        lineHeight: { default: null },
        fontWeight: { default: 'normal' },
        textAlign: { default: null },
        fontFamily: { default: null }, // Added fontFamily
    },
    content: 'inline*',
    group: 'block',
    defining: true,
    parseDOM: [
        {
            tag: 'h1',
            getAttrs: node => ({
                level: 1,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        },
        {
            tag: 'h2',
            getAttrs: node => ({
                level: 2,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        },
        {
            tag: 'h3',
            getAttrs: node => ({
                level: 3,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        },
        {
            tag: 'h4',
            getAttrs: node => ({
                level: 4,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        },
        {
            tag: 'h5',
            getAttrs: node => ({
                level: 5,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        },
        {
            tag: 'h6',
            getAttrs: node => ({
                level: 6,
                fontWeight: node.style?.fontWeight || 'normal',
                lineHeight: node.style?.lineHeight || null,
                textAlign: node.style.textAlign || null,
                fontFamily: node.style?.fontFamily || null, // Get fontFamily from style
            })
        }
    ],
    toDOM(node) {
        const tag = `h${node.attrs.level}`;
        const style = [];

        if (node.attrs.lineHeight) {
            style.push(`line-height: ${node.attrs.lineHeight}`);
        }

        if (node.attrs.fontWeight) {
            style.push(`font-weight: ${node.attrs.fontWeight}`);
        }

        if (node.attrs.textAlign) {
            style.push(`text-align: ${node.attrs.textAlign}`);
        }
        if (node.attrs.fontFamily) {
            style.push(`font-family: ${node.attrs.fontFamily}`); // Apply fontFamily
        }
        style.push('word-break:break-word;')

        return [tag, style.length ? { style: style.join('; ') } : {}, 0];
    },
};

const orderedList = {
    group: "block",
    content: "list_item+",
    attrs: {
        fontSize: { default: null },
        color: { default: null },
        background: { default: null },
    },
    parseDOM: [{
        tag: "ol",
        getAttrs: (dom) => ({
            fontSize: dom.style.fontSize || null,
            color: dom.style.color || null,
            background: dom.style.backgroundColor || null,
        }),
    }],
    toDOM: (node) => {
        const { fontSize, color, background } = node.attrs;
        const style = [
            fontSize ? `font-size: ${fontSize}` : '',
            color ? `color: ${color}` : '',
            background ? `background-color: ${background}` : '',
            `margin-left: 24px`
        ].filter(Boolean).join('; ');

        return ['ol', { style }, 0];
    }
};


const bulletList = {
    content: "list_item+",
    group: "block",
    attrs: {
        color: { default: null },
        background: { default: null }
    },
    parseDOM: [{
        tag: "ul",
        getAttrs: (dom) => ({
            color: dom.style.color || null,
            background: dom.style.backgroundColor || null
        })
    }],
    toDOM: (node) => {
        const { color, background } = node.attrs;
        const style = [
            color ? `color: ${color}` : '',
            background ? `background-color: ${background}` : '',
            `margin-left: 24px`
        ].filter(Boolean).join('; ');

        return ['ul', { style }, 0];
    }
}

const listItem = {
    content: "paragraph block*",
    toDOM: () => ["li", 0],
    parseDOM: [{ tag: "li" }]
};

// const variableNodeSpec = {
//     inline: true,
//     content: "inline*",
//     group: 'inline',
//     atom: false,
//     selectable: false,
//     draggable: false,
//     attrs: {
//         text: { default: 'variable' },
//         variable: { default: '' },
//     },
//     parseDOM: [
//         {
//             tag: 'span[data-variable]',
//             getAttrs(dom) {
//                 return {
//                     variable: dom.getAttribute('data-variable'),
//                     text: dom.textContent,
//                 };
//             },
//         },
//     ],
//     toDOM(node) {
//         const { text, variable } = node.attrs;
//         return [
//             'span',
//             {},
//             [
//                 'span',
//                 ' '
//             ],
//             [
//                 'span',
//                 {
//                     'data-variable': variable,
//                     style: 'background-color:#f2f2f2; padding: 2px 4px; border-radius: 4px;border:1px dashed grey;',
//                 },
//                 text
//             ],
//             [
//                 'span',
//                 ' '
//             ],
//         ];
//     },
// };


const variableNodeSpec = {
    inline: true,
    group: "inline",
    atom: true,
    selectable: false,

    attrs: {
        value: { default: '' },
        variable: { default: '' },
    },
    parseDOM: [
        {
            tag: "span",
            getAttrs: dom => ({
                variable: dom.getAttribute("data-variable"),
                value: dom.textContent,
            })
        }
    ],
    toDOM: (node) => [
        "span",
        {
            "data-variable": node.attrs.variable,
        },
        node.attrs.value
    ]
};

const imagePlaceholderNodeSpec = {
    inline: true,
    group: 'inline',
    atom: true,
    selectable: false,
    draggable: false,
    attrs: {
        id: { default: '' },
    },
    parseDOM: [],
    toDOM: () => ['span', { 'data-image-placeholder': '1', style: 'display:none' }],
}

const imageNodeSpec = {
    inline: true,
    attrs: {
        src: {},
        alt: { default: null },
        title: { default: null },
        width: { default: null },
        height: { default: null },
        style: { default: null },
        sizeMode: { default: 'bestFit' },
        naturalWidth: { default: null },
        naturalHeight: { default: null },
    },
    group: 'inline',
    draggable: true,
    parseDOM: [{
        tag: 'img[src]',
        getAttrs(dom) {
            const explicitMode = dom.getAttribute('data-size-mode');
            const style = dom.getAttribute('style') || '';
            return {
                src: dom.getAttribute('src'),
                alt: dom.getAttribute('alt'),
                title: dom.getAttribute('title'),
                width: dom.getAttribute('width') || null,
                height: dom.getAttribute('height') || null,
                style: style || null,
                sizeMode: explicitMode || detectSizeMode(style),
            };
        }
    }],
    toDOM(node) {
        const { src, alt, title, sizeMode } = node.attrs;

        const styleMap = {
            small: 'width:200px;max-width:100%;height:auto;',
            original: 'width:auto;max-width:none;height:auto;',
            bestFit: 'max-width:100%;width:auto;height:auto;',
        };

        const attrs = {
            src,
            style: styleMap[sizeMode] || styleMap.bestFit,
            'data-size-mode': sizeMode || 'bestFit',
        };
        if (alt) attrs.alt = alt;
        if (title) attrs.title = title;

        return ['img', attrs];
    }
};

const mentionSpec = {
    inline: true,
    group: "inline",
    selectable: false,
    draggable: false,
    attrs: { name: {} },
    toDOM: (node) => {
        return [
            'span',
            {},
            [
                "span",
                {
                    class: "mention",
                    'data-mention': node.attrs.name,
                    style: 'box-shadow: rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px; padding:2px 4px;border-radius:6px; background-color:#ffffff'
                }
                , "@" + node.attrs.name
            ],
            [
                'span',
                ' '
            ],
        ];
    }
}


const divNodeSpec = {
    content: 'block*',
    group: 'block',
    attrs: {
        style: { default: null },
        class: { default: null },
    },
    parseDOM: [{
        tag: 'div',
        getAttrs(dom) {
            return {
                style: dom.getAttribute('style') || null,
                class: dom.getAttribute('class') || null,
            };
        }
    }],
    toDOM(node) {
        const { style, class: className } = node.attrs;
        const attrs = {};
        if (style) attrs.style = style;
        if (className) attrs.class = className;
        return ['div', attrs, 0];
    }
};


const spanNodeSpec = {
    inline: true,
    group: 'inline',
    content: 'text*',
    attrs: {
        style: { default: null },
        class: { default: null },
    },
    parseDOM: [{
        tag: 'span',
        getAttrs(dom) {
            return {
                style: dom.getAttribute('style') || null,
                class: dom.getAttribute('class') || null,
            };
        }
    }],
    toDOM(node) {
        const { style, class: className } = node.attrs;
        const attrs = {};
        if (style) attrs.style = style;
        if (className) attrs.class = className;
        return ['span', attrs, 0];
    }
};
export const schema = new Schema({
    nodes: {
        doc: { content: 'block+' },
        paragraph: paragraphNodeSpec,
        heading: headingNodeSpec,
        text: { group: 'inline' },
        ordered_list: orderedList,
        bullet_list: bulletList,
        list_item: listItem,
        div: divNodeSpec,
        span: spanNodeSpec,
        // html_span: htmlSpanNodeSpec,
        variable: variableNodeSpec,
        image: imageNodeSpec,
        image_placeholder: imagePlaceholderNodeSpec,
        mention: mentionSpec,
        hard_break: {
            inline: true,
            group: 'inline',
            selectable: false,
            parseDOM: [{ tag: 'br' }],
            toDOM() { return ['br']; }
        },
    },
    marks: {
        fontSize: fontSizeMark,
        link: linkMark,
        textColor: textColorMark,
        strong: { parseDOM: [{ tag: 'strong' }, { tag: 'b', getAttrs: () => null }], toDOM: () => ['strong', 0], },
        em: { parseDOM: [{ tag: 'i' }, { tag: 'em' }], toDOM: () => ['em', 0], },
        // underline: { parseDOM: [{ tag: 'u' },], toDOM: () => ['u', 0], },
        subscript: { parseDOM: [{ tag: 'sub' }], toDOM: () => ['sub', 0], excludes: 'superscript' },
        superscript: { parseDOM: [{ tag: 'sup' }], toDOM: () => ['sup', 0], excludes: 'subscript' },
        strikethrough: { parseDOM: [{ tag: 's' },], toDOM: () => ['s', 0], },
        uppercase: uppercaseMark,
        lowercase: lowercaseMark,
        fontFamily: fontFamilyMark,
        letterSpacing: letterSpacingMark,
        backgroundColor: backgroundColorMark,
        underline: underlineMark,
    },
});