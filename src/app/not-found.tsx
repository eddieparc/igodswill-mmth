import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 p-6">
      <div className="text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-zinc-100">
          🔍
        </div>
        <h1 className="text-lg font-bold text-zinc-900">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          요청하신 페이지가 존재하지 않거나
          <br />
          주소가 변경되었을 수 있습니다.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-900 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-zinc-800 active:scale-[0.98]"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
