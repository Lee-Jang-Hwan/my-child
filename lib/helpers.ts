// 클라이언트와 서버 모두에서 사용 가능한 헬퍼 함수들

/**
 * 나이 계산 (년, 월, 일)
 */
export function calculateAge(birthDate: string): { years: number; months: number; days: number } {
  const birth = new Date(birthDate);
  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  // 일수가 음수면 전월에서 빌림
  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }

  // 월수가 음수면 전년에서 빌림
  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

/**
 * 나이를 문자열로 포맷
 */
export function formatAge(birthDate: string): string {
  const { years, months, days } = calculateAge(birthDate);

  if (years === 0 && months === 0) {
    return `${days}일`;
  } else if (years === 0) {
    return `${months}개월 ${days}일`;
  } else {
    return `${years}세 ${months}개월`;
  }
}

/**
 * 파일 이름 생성 (timestamp + random)
 */
export function generateFileName(originalName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const extension = originalName.split('.').pop();
  return `${timestamp}_${random}.${extension}`;
}

/**
 * 저장소 경로 생성
 */
export function generateStoragePath(
  familyId: string,
  childId: string,
  type: 'profile' | 'posts',
  fileName: string,
  postId?: string
): string {
  if (type === 'profile') {
    return `families/${familyId}/children/${childId}/profile/${fileName}`;
  } else {
    if (!postId) {
      throw new Error('postId is required for posts type');
    }
    return `families/${familyId}/children/${childId}/posts/${postId}/${fileName}`;
  }
}
