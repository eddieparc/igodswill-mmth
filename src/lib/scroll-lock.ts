"use client";

import { useEffect } from "react";

let lockCount = 0;
let savedScrollY = 0;

export function lockBodyScroll() {
  if (lockCount === 0) {
    savedScrollY = window.scrollY;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = "100%";
  }
  lockCount++;
}

export function unlockBodyScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    window.scrollTo(0, savedScrollY);
  }
}

/**
 * 마운트 시 body 스크롤 잠금, 언마운트 시 해제.
 * Sheet/Dialog/Popover 등 오버레이 내부에서 조건부 렌더링과 함께 사용.
 */
export function ScrollLockEffect(): null {
  useEffect(() => {
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, []);
  return null;
}
