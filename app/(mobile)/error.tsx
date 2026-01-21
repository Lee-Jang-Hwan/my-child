"use client";

import { useEffect } from "react";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error boundary caught:", error);
  }, [error]);

  return (
    <div>
      <MobileHeader title="오류 발생" showBack />

      <div className="p-4">
        <Card className="border-red-200">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="p-3 bg-red-50 rounded-full">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-gray-900">
                  문제가 발생했습니다
                </h2>
                <p className="text-sm text-gray-600">
                  페이지를 불러오는 중 오류가 발생했습니다.
                </p>
                {process.env.NODE_ENV === "development" && error.message && (
                  <p className="text-xs text-red-600 font-mono mt-4 p-2 bg-red-50 rounded">
                    {error.message}
                  </p>
                )}
              </div>

              <div className="flex gap-2 w-full">
                <Button onClick={reset} className="flex-1">
                  다시 시도
                </Button>
                <Button
                  onClick={() => (window.location.href = "/")}
                  variant="outline"
                  className="flex-1"
                >
                  홈으로
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
