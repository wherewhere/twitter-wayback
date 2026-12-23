import {
    vShow,
    Comment,
    type ObjectDirective,
    type DirectiveBinding,
    type Slot,
    type VNode,
    type VNodeChild
} from "vue";

function hasContent(node: VNode): boolean {
    if (typeof node.type !== "symbol") {
        return true;
    }
    else if (node.type === Comment) {
        return false;
    }
    else {
        const children = node.children;
        return typeof children === "string" ? !!children.trimStart().length
            : Array.isArray(children) ? children.some(childHasContent)
                : !!children;
    }
}

function childHasContent(node: VNodeChild) {
    return typeof node === "number" ? true
        : !node ? false
            : typeof node === "string" ? !!node.trimStart().length
                : Array.isArray(node) ? node.some(childHasContent)
                    : typeof node === "object" && hasContent(node);
}

export function isSlot(slot?: Slot | null) {
    return typeof slot === "function" && slot().some(hasContent);
}

type GetElement<T> = T extends ObjectDirective<infer E> ? E : never;
type VShowElement = GetElement<typeof vShow>;

function warpBinding<T extends DirectiveBinding>(binding: T, value: boolean, oldValue = false) {
    return {
        instance: binding.instance,
        value,
        oldValue,
        arg: binding.arg,
        modifiers: binding.modifiers,
        dir: vShow
    };
}

const visible = new WeakMap<VShowElement, boolean>();
const directive: ObjectDirective<VShowElement, Slot | null | undefined> = {
    beforeMount(el, binding, vnode, prevVNode) {
        const value = isSlot(binding.value);
        visible.set(el, value);
        vShow.beforeMount!(el, warpBinding(binding, value), vnode, prevVNode);
    },
    mounted(el, binding, vnode, prevVNode) {
        const value = visible.get(el) || false;
        vShow.mounted!(el, warpBinding(binding, value), vnode, prevVNode);
    },
    updated(el, binding, vnode, prevVNode) {
        const value = isSlot(binding.value);
        const oldValue = visible.get(el) || false;
        visible.set(el, value);
        vShow.updated!(el, warpBinding(binding, value, oldValue), vnode, prevVNode);
    },
    beforeUnmount(el, binding, vnode, prevVNode) {
        const value = visible.get(el) || false;
        visible.delete(el);
        vShow.beforeUnmount!(el, warpBinding(binding, value), vnode, prevVNode);
    }
};

export default directive;