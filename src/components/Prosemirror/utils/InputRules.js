import { InputRule } from 'prosemirror-inputrules';
import { wrapInList } from 'prosemirror-schema-list';

export function listInputRule(orderedListType, unorderedListType) {
    // return new InputRule(/^\s*(\d+\.)\s$|^\s*([*-])\s$/, (state, match, start, end) => {
    return new InputRule(/^[\s\u200B]*(\d+\.) $|^[\s\u200B]*([*-]) $/, (state, match, start, end) => {

        // to avode empty all text editor if editor is empty it recreated with default styling.
        // let tr = state.tr.insertText('\u200B', end).delete(start, end);

        let $start = state.doc.resolve(start);
        let $end = state.doc.resolve(end);
        let node = $end.parent;

        let tr = state.tr
        const textAfter = node.textBetween($end.parentOffset, node.content.size, undefined, '\uFFFC');
        if (textAfter) {
            tr = state.tr.delete(start, end)
        } else {
            tr = state.tr.insertText('\u200B', end).delete(start, end);
        }

        const tempState = state.apply(tr);
        $start = tempState.doc.resolve(start);
        const blockStart = $start.start();
        const blockEnd = $start.end();

        tr = tr.removeMark(blockStart, blockEnd);

        const nodePos = $start.before();
        node = $start.parent;
        const newAttrs = { ...node.attrs };
        if (newAttrs.class) {
            delete newAttrs.class;
            tr = tr.setNodeMarkup(nodePos, undefined, newAttrs, node.marks);
        }


        const range = $start.blockRange();
        if (!range) return null;
        const isOrderedList = match[1];
        const listType = isOrderedList ? orderedListType : unorderedListType;

        const didWrap = wrapInList(listType)(tempState, (wrappedTr) => {
            wrappedTr.steps.forEach(step => tr.step(step));
        });

        return didWrap ? tr : null;
    });
}


