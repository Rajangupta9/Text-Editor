export default function VariableNodeView(node, view, getPos) {
    const dom = document.createElement("span");

    dom.setAttribute("data-variable", node.attrs.variable);
    dom.style.cssText = "background:#f4f6f9;border:1px dashed #667085;display:inline-flex;align-items:center;position:relative;border-radius:4px;";
    const label = document.createElement("span");
    label.textContent = node.attrs.value;

    const deleteBtn = document.createElement("span");
    deleteBtn.textContent = "✕";
    deleteBtn.contentEditable = "false";

    deleteBtn.style.cssText =
        "position:absolute;right:3px;" +
        "width:15px;height:15px;" +
        "display:flex;align-items:center;justify-content:center;" +
        "font-size:12px;border-radius:6px;" +
        "background:#A5AAB4;color:#FFFFFF;" +
        "cursor:pointer;opacity:0;transition:0.15s ease;line-height:normal;";

    deleteBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const pos = getPos();
        view.dispatch(
            view.state.tr.delete(pos, pos + node.nodeSize)
        );
    };

    dom.appendChild(label);
    dom.appendChild(deleteBtn);

    // hover behavior (JS way, no CSS needed)
    dom.onmouseenter = () => {
        deleteBtn.style.opacity = "1";
    };

    dom.onmouseleave = () => {
        deleteBtn.style.opacity = "0";
    };

    return { dom };
}