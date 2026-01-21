"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { AgeDisplay } from "./age-display";
import type { Child } from "@/types/child";
import { Baby } from "lucide-react";

interface ChildCardProps {
  child: Child;
}

export function ChildCard({ child }: ChildCardProps) {
  // Get first character of name for fallback
  const fallback = child.name.charAt(0).toUpperCase();

  return (
    <Link href={`/children/${child.id}`}>
      <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Profile Image */}
            <Avatar className="h-16 w-16">
              {child.profile_image_path ? (
                <AvatarImage src={child.profile_image_path} alt={child.name} />
              ) : null}
              <AvatarFallback className="bg-blue-100 text-blue-600 text-xl font-semibold">
                {fallback}
              </AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {child.name}
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Baby className="h-4 w-4" />
                <AgeDisplay birthDate={child.birth_date} />
              </div>
              {child.notes && (
                <p className="text-sm text-gray-600 mt-1 truncate">
                  {child.notes}
                </p>
              )}
            </div>

            {/* Gender Badge */}
            {child.gender && (
              <div className="flex-shrink-0">
                {child.gender === 'male' && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    남아
                  </span>
                )}
                {child.gender === 'female' && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                    여아
                  </span>
                )}
                {child.gender === 'other' && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    기타
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
