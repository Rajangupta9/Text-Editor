let spinnerStyleInjected = false

function injectSpinnerStyle() {
    if (spinnerStyleInjected) return
    const style = document.createElement('style')
    style.textContent = `
        @keyframes pm-img-spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `
    document.head.appendChild(style)
    spinnerStyleInjected = true
}

export default function ImagePlaceholderNodeView(node, view, getPos) {
    injectSpinnerStyle()

    const wrapper = document.createElement('span')
    wrapper.contentEditable = 'false'
    wrapper.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'width:120px',
        'height:120px',
        'background:#f4f6f9',
        'border:2px dashed #d0d5dd',
        'border-radius:8px',
        'vertical-align:bottom',
        'flex-shrink:0',
    ].join(';')

    const spinner = document.createElement('div')
    spinner.style.cssText = [
        'width:32px',
        'height:32px',
        'border:3px solid #e0e0e0',
        'border-top-color:#6D28D9',
        'border-radius:50%',
        'animation:pm-img-spin 0.8s linear infinite',
    ].join(';')

    wrapper.appendChild(spinner)

    return {
        dom: wrapper,
        update(updatedNode) {
            return updatedNode.type === node.type
        },
    }
}