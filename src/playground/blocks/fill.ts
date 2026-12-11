import { cn } from '@/lib/utils';
import type { RenderContext } from '@/playground/model/types';

/**
 * Class cho component bên trong một node.
 * Node "vừa nội dung" (hug): component giữ kích thước tự nhiên.
 * Node có kích thước cố định hoặc "giãn hết": component lấp đầy khung node.
 */
export const fillClass = (ctx: RenderContext) => cn(ctx.fillWidth && 'w-full', ctx.fillHeight && 'h-full');
