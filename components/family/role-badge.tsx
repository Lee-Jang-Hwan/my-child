import { Badge } from "@/components/ui/badge";
import type { FamilyRole } from "@/types/family";

interface RoleBadgeProps {
  role: FamilyRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  if (role === "owner") {
    return (
      <Badge variant="default" className="bg-purple-600 hover:bg-purple-700">
        소유자
      </Badge>
    );
  }

  return (
    <Badge variant="secondary">
      멤버
    </Badge>
  );
}
