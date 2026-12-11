import { createUsePuck, useGetPuck } from '@puckeditor/core';
import { useCallback } from 'react';

import type { PlaygroundConfig } from '@/playground/puck.config';

const usePuck = createUsePuck<PlaygroundConfig>();

/** Trả về hàm bỏ chọn khối hiện tại (không làm gì nếu chưa chọn hoặc đang kéo). */
export function useDeselect() {
  const getPuck = useGetPuck();
  const dispatch = usePuck((state) => state.dispatch);
  return useCallback(() => {
    const { selectedItem, appState } = getPuck();
    if (!selectedItem || appState.ui.isDragging) return;
    dispatch({ type: 'setUi', ui: { itemSelector: null } });
  }, [dispatch, getPuck]);
}
