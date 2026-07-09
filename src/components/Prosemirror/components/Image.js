import { useRef } from "react"
import { useProseContext } from "../ProseContext"
import ToolbarButton from "./ToolbarButton"
import { ImageOutlined } from "@mui/icons-material"
import { TextSelection } from "prosemirror-state"

const MAX_INSERT_WIDTH = 600

const getDimensionsFromSrc = (src) =>
    new Promise((resolve) => {
        const img = new window.Image()
        img.onload = () => resolve({ naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight })
        img.onerror = () => resolve({ naturalWidth: null, naturalHeight: null })
        img.src = src
    })

const insertPlaceholder = (view, placeholderId) => {
    const { state, dispatch } = view
    const placeholderType = state.schema.nodes.image_placeholder
    if (!placeholderType) return
    const placeholder = placeholderType.create({ id: placeholderId })
    const tr = state.tr.replaceSelectionWith(placeholder)
    dispatch(tr.scrollIntoView())
}

const replacePlaceholder = (view, placeholderId, { src, naturalWidth, naturalHeight }) => {
    const { state, dispatch } = view
    let placeholderPos = null

    state.doc.descendants((node, pos) => {
        if (
            node.type === state.schema.nodes.image_placeholder &&
            node.attrs.id === placeholderId
        ) {
            placeholderPos = pos
            return false
        }
    })

    if (placeholderPos == null) return

    let displayWidth = null
    let displayHeight = null

    if (naturalWidth && naturalHeight) {
        displayWidth = Math.min(naturalWidth, MAX_INSERT_WIDTH)
        displayHeight = Math.round(displayWidth * (naturalHeight / naturalWidth))
    }

    const imageNode = state.schema.nodes.image.create({
        src,
        sizeMode: 'bestFit',
        naturalWidth: naturalWidth || null,
        naturalHeight: naturalHeight || null,
        width: displayWidth,
        height: displayHeight,
    })

    const tr = state.tr.replaceWith(placeholderPos, placeholderPos + 1, imageNode)

    // Insert ZWSP after image so cursor has a visible text position to sit in
    const posAfterImage = placeholderPos + imageNode.nodeSize
    tr.insertText('\u200b', posAfterImage)
    tr.setSelection(TextSelection.create(tr.doc, posAfterImage + 1))

    dispatch(tr)
}

const removePlaceholder = (view, placeholderId) => {
    const { state, dispatch } = view
    let placeholderPos = null

    state.doc.descendants((node, pos) => {
        if (
            node.type === state.schema.nodes.image_placeholder &&
            node.attrs.id === placeholderId
        ) {
            placeholderPos = pos
            return false
        }
    })

    if (placeholderPos == null) return
    const tr = state.tr.delete(placeholderPos, placeholderPos + 1)
    dispatch(tr)
}

const Image = ({ imageUploadFn }) => {
    const { editorView } = useProseContext()
    const fileInputRef = useRef(null)

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        e.target.value = ""

        const view = editorView?.current
        if (!view) return

        const placeholderId = crypto.randomUUID()
        insertPlaceholder(view, placeholderId)

        if (imageUploadFn) {
            try {
                const result = await imageUploadFn(file)

                let { naturalWidth, naturalHeight } = result

                // Backend can't decode SVG dimensions — fall back to loading the image
                if (!naturalWidth || !naturalHeight) {
                    const dims = await getDimensionsFromSrc(result.url)
                    naturalWidth = dims.naturalWidth
                    naturalHeight = dims.naturalHeight
                }

                replacePlaceholder(view, placeholderId, {
                    src: result.url,
                    naturalWidth,
                    naturalHeight,
                })
            } catch (err) {
                console.error("Image upload failed:", err)
                removePlaceholder(view, placeholderId)
            }
        } else {
            // No upload function — use local blob URL directly
            try {
                const src = URL.createObjectURL(file)
                const { naturalWidth, naturalHeight } = await getDimensionsFromSrc(src)
                replacePlaceholder(view, placeholderId, { src, naturalWidth, naturalHeight })
            } catch (err) {
                removePlaceholder(view, placeholderId)
            }
        }
    }

    return (
        <>
            <ToolbarButton
                title="Image"
                onClick={() => fileInputRef.current?.click()}
            >
                <ImageOutlined />
            </ToolbarButton>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
            />
        </>
    )
}

export default Image