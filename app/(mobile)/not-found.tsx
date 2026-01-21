import { MobileHeader } from "@/components/mobile/mobile-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchX } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <MobileHeader title="페이지를 찾을 수 없습니다" />

      <div className="p-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="p-3 bg-gray-100 rounded-full">
                <SearchX className="h-8 w-8 text-gray-600" />
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-gray-900">
                  404 - 페이지를 찾을 수 없습니다
                </h2>
                <p className="text-sm text-gray-600">
                  요청하신 페이지가 존재하지 않거나 이동되었습니다.
                </p>
              </div>

              <Link href="/" className="w-full">
                <Button className="w-full">홈으로 돌아가기</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
