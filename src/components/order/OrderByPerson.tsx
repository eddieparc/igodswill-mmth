"use client";

import { useState } from "react";
import type { OrderItem, ParticipantData } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Copy, Pencil, LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

/* ── 동일 메뉴 병합 유틸 ── */

interface MergedOrderGroup {
  representative: OrderItem;
  allOrders: OrderItem[];
  totalQuantity: number;
}

function orderMergeKey(o: OrderItem): string {
  const opts = (o.options ?? [])
    .map((op) => `${op.type}:${op.label}:${op.price}`)
    .sort()
    .join("|");
  return `${o.menuItemId}|${o.temperature ?? ""}|${o.size ?? ""}|${o.unitPrice}|${opts}`;
}

function mergePersonOrders(orders: OrderItem[]): MergedOrderGroup[] {
  const map = new Map<string, MergedOrderGroup>();
  for (const order of orders) {
    const key = orderMergeKey(order);
    const existing = map.get(key);
    if (existing) {
      existing.allOrders.push(order);
      existing.totalQuantity += order.quantity;
    } else {
      map.set(key, {
        representative: order,
        allOrders: [order],
        totalQuantity: order.quantity,
      });
    }
  }
  return Array.from(map.values());
}
interface OrderByPersonProps {
  orders: OrderItem[];
  participants: ParticipantData[];
  myName: string;
  onDelete: (orderId: number) => void;
  onCopyOrder: (order: OrderItem) => void;
  onEditOrder: (order: OrderItem, mergedOrderIds?: number[]) => void;
  onChangeName: (newName: string) => Promise<void>;
  onTogglePass: (isPass: boolean) => void;
  onKick: (name: string) => Promise<void>;
  isCreator: boolean;
  isClosed: boolean;
}

export function OrderByPerson({ orders, participants, myName, onDelete, onCopyOrder, onEditOrder, onChangeName, onTogglePass, onKick, isCreator, isClosed }: OrderByPersonProps) {
  const { toast } = useToast();
  const [pendingDeleteOrder, setPendingDeleteOrder] = useState<OrderItem | null>(null);
  const [showNameDialog, setShowNameDialog] = useState(false);
  const [newName, setNewName] = useState("");
  const [pendingKickName, setPendingKickName] = useState<string | null>(null);

  // 사람별 그룹핑
  const byPerson = new Map<string, OrderItem[]>();
  for (const order of orders) {
    const list = byPerson.get(order.personName) || [];
    list.push(order);
    byPerson.set(order.personName, list);
  }

  const openNameDialog = () => {
    setNewName(myName);
    setShowNameDialog(true);
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || trimmed === myName) return;
    await onChangeName(trimmed);
    setShowNameDialog(false);
    toast("이름이 변경되었습니다", "success");
  };

  const NameEditButton = () => (
    <button
      onClick={openNameDialog}
      className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-500"
      aria-label="이름 변경"
    >
      <Pencil className="size-3" />
    </button>
  );

  return (
    <>
      <div>
        <h3 className="mb-2 font-bold">개인별 주문</h3>
        <div className="space-y-3">
          {Array.from(byPerson.entries()).map(([name, personOrders]) => {
            const personTotal = personOrders.reduce(
              (sum, o) => sum + o.unitPrice * o.quantity,
              0
            );
            const isMe = name === myName;

            return (
              <div key={name} className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-zinc-900 text-lg">
                      {name}
                    </span>
                    {isMe && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">나</span>
                    )}
                    {isMe && <NameEditButton />}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">
                      {personTotal.toLocaleString()}원
                    </span>
                    {isCreator && !isMe && (
                      <button
                        onClick={() => setPendingKickName(name)}
                        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-red-50 hover:text-red-400"
                        aria-label="내보내기"
                      >
                        <LogOut className="size-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {mergePersonOrders(personOrders).map((group) => {
                    const order = group.representative;
                    const label = [
                      order.menuName,
                      order.temperature,
                      order.size,
                    ]
                      .filter(Boolean)
                      .join(" ");
                    const optionLabels = (order.options ?? []).map((o) => o.label).join(", ");
                    const groupPrice = order.unitPrice * group.totalQuantity;

                    return (
                      <div
                        key={orderMergeKey(order)}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-muted-foreground">
                          • {label}
                          {optionLabels && (
                            <span className="text-xs"> ({optionLabels})</span>
                          )}
                          {group.totalQuantity > 1 && ` ×${group.totalQuantity}`}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">
                            {groupPrice.toLocaleString()}원
                          </span>
                          {isMe ? (
                            <>
                              {!isClosed && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs text-zinc-500"
                                  onClick={() => {
                                    const otherIds = group.allOrders
                                      .filter((o) => o.id !== order.id)
                                      .map((o) => o.id);
                                    onEditOrder(
                                      { ...order, quantity: group.totalQuantity },
                                      otherIds.length > 0 ? otherIds : undefined
                                    );
                                  }}
                                >
                                  수정
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs text-destructive"
                                onClick={() => setPendingDeleteOrder(group.allOrders[group.allOrders.length - 1])}
                              >
                                삭제
                              </Button>
                            </>
                          ) : (
                            !isClosed && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 gap-1 px-2 text-xs text-primary"
                                onClick={() => onCopyOrder(order)}
                              >
                                <Copy className="size-3" />
                                나도 이거로!
                              </Button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* 참여했지만 아직 주문하지 않은 사람들 */}
          {participants.map((p) => {
            const isMe = p.name === myName;
            return (
              <div key={p.id} className="rounded-2xl bg-white/60 p-5 ring-1 ring-zinc-100/60">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-zinc-400 text-lg">
                      {p.name}
                    </span>
                    {isMe && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">나</span>
                    )}
                    {isMe && <NameEditButton />}
                  </div>
                  <div className="flex items-center gap-2">
                    {p.isPass ? (
                      <span className="text-sm text-zinc-400">안 먹을래요 🙅</span>
                    ) : (
                      <span className="text-sm text-zinc-400">메뉴 골라보는 중 🤔</span>
                    )}
                    {isMe && !isClosed && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`h-7 rounded-full px-3 text-xs font-semibold ${p.isPass ? "text-primary" : "text-zinc-400"}`}
                        onClick={() => onTogglePass(!p.isPass)}
                      >
                        {p.isPass ? "취소" : "안 먹을래요"}
                      </Button>
                    )}
                    {isCreator && !isMe && (
                      <button
                        onClick={() => setPendingKickName(p.name)}
                        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-red-50 hover:text-red-400"
                        aria-label="내보내기"
                      >
                        <LogOut className="size-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!pendingDeleteOrder} onOpenChange={(open) => { if (!open) setPendingDeleteOrder(null); }}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>주문 삭제</DialogTitle>
            <DialogDescription>
              {pendingDeleteOrder && (
                <>
                  <strong>{pendingDeleteOrder.menuName}</strong>을(를) 정말 삭제하시겠습니까?
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              취소
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (pendingDeleteOrder) {
                  onDelete(pendingDeleteOrder.id);
                  setPendingDeleteOrder(null);
                }
              }}
            >
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Name Change Dialog */}
      <Dialog open={showNameDialog} onOpenChange={setShowNameDialog}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>이름 변경</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleNameSubmit} className="flex flex-col gap-4">
            <Input
              placeholder="새 이름을 입력하세요"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
              className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 px-4 text-base focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-xl font-semibold"
                onClick={() => setShowNameDialog(false)}
              >
                취소
              </Button>
              <Button
                type="submit"
                className="h-11 flex-1 rounded-xl font-semibold"
                disabled={!newName.trim() || newName.trim() === myName}
              >
                변경
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Kick Confirmation Dialog */}
      <Dialog open={!!pendingKickName} onOpenChange={(open) => { if (!open) setPendingKickName(null); }}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>내보내기</DialogTitle>
            <DialogDescription>
              {pendingKickName && (
                <>
                  <strong>{pendingKickName}</strong>님을 정말 내보내시겠습니까?<br />해당 참여자의 주문도 함께 삭제됩니다.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              취소
            </DialogClose>
            <Button
              variant="destructive"
              onClick={async () => {
                if (pendingKickName) {
                  await onKick(pendingKickName);
                  setPendingKickName(null);
                }
              }}
            >
              내보내기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
