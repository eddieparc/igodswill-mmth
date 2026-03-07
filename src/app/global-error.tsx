"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ko">
      <body className="bg-zinc-100 font-sans antialiased">
        <div className="mx-auto min-h-dvh max-w-lg bg-zinc-50 shadow-[0_0_40px_rgba(0,0,0,0.06)]">
          <div className="flex min-h-dvh flex-col items-center justify-center p-6">
            <div className="text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-zinc-100">
                🚧
              </div>
              <h1 className="text-lg font-bold text-zinc-900">
                앗, 문제가 발생했어요
              </h1>
              <p className="mt-2 text-sm text-zinc-500">
                일시적인 오류가 발생했습니다.
                <br />
                잠시 후 다시 시도해주세요.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  onClick={reset}
                  className="h-12 w-full rounded-2xl bg-zinc-900 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-zinc-800 active:scale-[0.98]"
                >
                  다시 시도
                </button>
                <a
                  href="/"
                  className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-white text-sm font-semibold text-zinc-700 ring-1 ring-zinc-200 transition-all hover:bg-zinc-50 active:scale-[0.98]"
                >
                  홈으로 돌아가기
                </a>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
