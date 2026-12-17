// 中身の部品（問題文・解説など）の並びを描く。部品の書き方は lib/blocks.ts
//   入れ物の div に付けるもの（className・hidden・ref・style など）はそのまま渡せる
import type { ComponentProps } from 'react';
import { blocksHtml, html } from '../lib/blocks';
import type { Block } from '../lib/types';

export default function Blocks({ blocks, ...div }: { blocks: Block[] } & ComponentProps<'div'>) {
  return <div {...div} {...html(blocksHtml(blocks))} />;
}
