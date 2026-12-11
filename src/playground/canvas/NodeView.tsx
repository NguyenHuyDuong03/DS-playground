import { memo, useLayoutEffect, useRef, type ReactNode } from 'react';

import { editor, useEditor } from '@/playground/model/store';
import { updateNode } from '@/playground/model/tree';
import type { PNode } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';
import { contentLayout, nodeBoxStyle } from '@/playground/render/layout-style';

/**
 * Vẽ một node trên canvas (bản "đang chỉnh sửa" của render/StaticTree.tsx).
 * Cùng dùng `block.render` + layout-style, chỉ thêm data-* để canvas biết đâu là node, đâu là vùng thả.
 *
 * memo: node không đổi (cùng object) thì không vẽ lại. Cây được sửa kiểu bất biến
 * (immutable), nên chỉ nhánh bị sửa mới là object mới.
 */
export const NodeView = memo(function NodeView({ node, parent }: { node: PNode; parent: PNode | null }) {
  const body = <NodeBody node={node} />;
  if (!parent) return body; // Trang: khung bọc nằm ở Canvas.
  const block = getBlock(node.type);
  return (
    <div
      data-node-id={node.id}
      data-node-type={node.type}
      data-parent-id={parent.id}
      // Khối lá: tắt sự kiện chuột của component bên trong (xem editor.css), để cú bấm luôn
      // trúng khung node — kể cả Button đang disabled.
      data-leaf={block?.container ? undefined : ''}
      style={nodeBoxStyle(node, parent)}
    >
      {body}
    </div>
  );
});

function NodeBody({ node }: { node: PNode }) {
  const isDropTarget = useEditor((state) => state.dropTargetId === node.id);
  const editingField = useEditor((state) => (state.editingText?.id === node.id ? state.editingText.field : null));
  const block = getBlock(node.type);
  if (!block) return <UnknownBlock type={node.type} />;

  const props = { ...block.defaultProps, ...node.props };
  let content: ReactNode = null;
  if (block.container) {
    const { className, style } = contentLayout(node);
    content = (
      <div
        data-drop-id={node.id}
        data-layout={node.layout}
        data-drop-active={isDropTarget || undefined}
        className={className}
        style={style}
      >
        {node.children.map((child) => (
          <NodeView key={child.id} node={child} parent={node} />
        ))}
      </div>
    );
  }

  return block.render(props, {
    editing: true,
    fillWidth: node.w !== 'hug',
    fillHeight: node.h !== 'hug' && node.type !== 'Page',
    text: (field) => (
      <InlineText
        // key đổi khi bật/tắt sửa: React dựng lại span, tránh lệch giữa chữ người dùng gõ và chữ React giữ.
        key={editingField === field ? 'edit' : 'view'}
        nodeId={node.id}
        field={field}
        value={String(props[field] ?? '')}
        active={editingField === field}
      />
    ),
    content,
  });
}

/** Chữ sửa trực tiếp trên canvas: double-click để sửa, Enter/bấm ra ngoài để lưu, Esc để huỷ. */
function InlineText({ nodeId, field, value, active }: { nodeId: string; field: string; value: string; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    el.focus();
    // Chọn hết chữ, như Figma khi vào chế độ sửa chữ.
    const range = document.createRange();
    range.selectNodeContents(el);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  }, [active]);

  if (!active) return <span data-inline-field={field}>{value}</span>;

  const finish = (save: boolean) => {
    const text = ref.current?.textContent ?? value;
    editor.setEditingText(null);
    if (save && text !== value) {
      editor.commit((root) => updateNode(root, nodeId, (n) => ({ ...n, props: { ...n.props, [field]: text } })));
    }
  };

  return (
    <span
      ref={ref}
      data-inline-field={field}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      className="cursor-text rounded-xs outline-1 outline-offset-2 outline-primary"
      onBlur={() => finish(true)}
      onKeyDown={(event) => {
        event.stopPropagation(); // không để phím tắt của canvas (Delete, mũi tên…) bắt phím khi đang gõ
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          ref.current?.blur();
        } else if (event.key === 'Escape') {
          if (ref.current) ref.current.textContent = value;
          ref.current?.blur();
        }
      }}
    >
      {value}
    </span>
  );
}

function UnknownBlock({ type }: { type: string }) {
  return (
    <div className="rounded-md border border-dashed border-destructive px-2 py-1 text-xs text-destructive">
      Không có component “{type}”
    </div>
  );
}
