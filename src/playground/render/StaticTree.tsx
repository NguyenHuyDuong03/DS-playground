import type { ReactNode } from 'react';

import type { PNode } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';

import { contentLayout, nodeBoxStyle, pageStyle } from './layout-style';

/** Vẽ cây node thành HTML tĩnh (không kéo thả). Dùng khi xuất file HTML. */
export function StaticPage({ page, width }: { page: PNode; width: number }) {
  // Trang Tự do: khung rộng cố định, nằm giữa màn hình. Trang Tự động: rộng theo màn hình.
  const style = { ...pageStyle(page, width), margin: '0 auto', ...(page.layout === 'auto' && { width: '100%' }) };
  return (
    <div style={style}>
      <BlockBody node={page} />
    </div>
  );
}

function StaticNode({ node, parent }: { node: PNode; parent: PNode }) {
  return (
    <div style={nodeBoxStyle(node, parent)}>
      <BlockBody node={node} />
    </div>
  );
}

function BlockBody({ node }: { node: PNode }) {
  const block = getBlock(node.type);
  if (!block) return null;
  const props = { ...block.defaultProps, ...node.props };
  let content: ReactNode = null;
  if (block.container) {
    const { className, style } = contentLayout(node);
    content = (
      <div className={className} style={style}>
        {node.children.map((child) => (
          <StaticNode key={child.id} node={child} parent={node} />
        ))}
      </div>
    );
  }
  return block.render(props, {
    editing: false,
    fillWidth: node.w !== 'hug',
    fillHeight: node.h !== 'hug' && node.type !== 'Page',
    text: (field) => String(props[field] ?? ''),
    content,
  });
}
