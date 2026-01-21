"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  Baby,
  Users,
  Camera,
  Heart,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import { createFamily } from "@/actions/families";
import { createChild } from "@/actions/children";

type Step = "welcome" | "family" | "child" | "complete";

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  const [loading, setLoading] = useState(false);
  const [familyName, setFamilyName] = useState("");
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [childName, setChildName] = useState("");
  const [childBirthDate, setChildBirthDate] = useState("");
  const [childGender, setChildGender] = useState<"male" | "female" | "">("");
  const [mounted, setMounted] = useState(false);

  const steps: { key: Step; title: string }[] = [
    { key: "welcome", title: "환영" },
    { key: "family", title: "가족" },
    { key: "child", title: "아이" },
    { key: "complete", title: "완료" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === currentStep);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCreateFamily = async () => {
    if (!familyName.trim() || !user?.id) return;

    setLoading(true);
    try {
      const result = await createFamily({
        name: familyName.trim(),
        owner_clerk_id: user.id,
      });
      if (result.success && result.family) {
        setFamilyId(result.family.id);
        setCurrentStep("child");
      }
    } catch (error) {
      console.error("Failed to create family:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChild = async () => {
    if (!childName.trim() || !childBirthDate || !familyId || !user?.id) return;

    setLoading(true);
    try {
      const result = await createChild({
        family_id: familyId,
        name: childName.trim(),
        birth_date: childBirthDate,
        gender: childGender || undefined,
        created_by: user.id,
      });
      if (result.success) {
        setCurrentStep("complete");
      }
    } catch (error) {
      console.error("Failed to create child:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipChild = () => {
    setCurrentStep("complete");
  };

  const handleComplete = () => {
    router.push("/dashboard");
  };

  if (!mounted) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom, rgba(0,0,0,0.05), white)' }} />
    );
  }

  const buttonStyle = {
    padding: '12px 24px',
    background: '#000',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  };

  const outlineButtonStyle = {
    ...buttonStyle,
    background: 'white',
    color: '#000',
    border: '1px solid #e5e7eb',
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '16px',
    outline: 'none',
    boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom, rgba(0,0,0,0.03), white)', display: 'flex', flexDirection: 'column', color: '#000' }}>
      {/* Progress Bar */}
      <div style={{ width: '100%', background: '#e5e7eb', height: '4px' }}>
        <div
          style={{
            background: '#000',
            height: '4px',
            transition: 'all 0.3s',
            width: `${((currentStepIndex + 1) / steps.length) * 100}%`
          }}
        />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        {currentStep === "welcome" && (
          <div style={{ width: '100%', maxWidth: '384px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ margin: '0 auto', width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Heart style={{ width: '40px', height: '40px', color: '#000' }} />
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>
                환영합니다, {user?.firstName || ""}님!
              </h1>
              <p style={{ color: '#6b7280', margin: 0 }}>
                아이의 소중한 순간을 기록하고 가족과 함께 공유하세요.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.03)' }}>
                <Users style={{ width: '20px', height: '20px', color: '#000' }} />
                <span style={{ fontSize: '14px' }}>가족 그룹 만들기</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.03)' }}>
                <Baby style={{ width: '20px', height: '20px', color: '#000' }} />
                <span style={{ fontSize: '14px' }}>아이 프로필 등록</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.03)' }}>
                <Camera style={{ width: '20px', height: '20px', color: '#000' }} />
                <span style={{ fontSize: '14px' }}>사진과 기록 저장</span>
              </div>
            </div>

            <button
              style={{ ...buttonStyle, width: '100%', justifyContent: 'center' }}
              onClick={() => setCurrentStep("family")}
            >
              시작하기
              <ChevronRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        )}

        {currentStep === "family" && (
          <div style={{ width: '100%', maxWidth: '384px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Users style={{ width: '20px', height: '20px' }} />
                가족 이름 설정
              </h3>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                가족 그룹의 이름을 설정하세요. 나중에 변경할 수 있습니다.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label htmlFor="familyName" style={{ fontSize: '14px', fontWeight: 500 }}>가족 이름</label>
                <input
                  id="familyName"
                  placeholder="예: 김씨 가족"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  style={outlineButtonStyle}
                  onClick={() => setCurrentStep("welcome")}
                >
                  <ChevronLeft style={{ width: '16px', height: '16px' }} />
                  이전
                </button>
                <button
                  style={{ ...buttonStyle, flex: 1, justifyContent: 'center', opacity: !familyName.trim() || loading ? 0.5 : 1 }}
                  onClick={handleCreateFamily}
                  disabled={!familyName.trim() || loading}
                >
                  {loading ? "생성 중..." : "다음"}
                  <ChevronRight style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === "child" && (
          <div style={{ width: '100%', maxWidth: '384px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Baby style={{ width: '20px', height: '20px' }} />
                첫 번째 아이 등록
              </h3>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                아이의 정보를 입력하세요. 나중에 추가할 수도 있습니다.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label htmlFor="childName" style={{ fontSize: '14px', fontWeight: 500 }}>이름</label>
                <input
                  id="childName"
                  placeholder="아이 이름"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label htmlFor="birthDate" style={{ fontSize: '14px', fontWeight: 500 }}>생년월일</label>
                <input
                  id="birthDate"
                  type="date"
                  value={childBirthDate}
                  onChange={(e) => setChildBirthDate(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 500 }}>성별 (선택)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      justifyContent: 'center',
                      background: childGender === "male" ? '#000' : 'white',
                      color: childGender === "male" ? 'white' : '#000',
                      border: '1px solid #e5e7eb',
                    }}
                    onClick={() => setChildGender("male")}
                  >
                    남자
                  </button>
                  <button
                    type="button"
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      justifyContent: 'center',
                      background: childGender === "female" ? '#000' : 'white',
                      color: childGender === "female" ? 'white' : '#000',
                      border: '1px solid #e5e7eb',
                    }}
                    onClick={() => setChildGender("female")}
                  >
                    여자
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  style={{ ...outlineButtonStyle, background: 'transparent' }}
                  onClick={handleSkipChild}
                >
                  건너뛰기
                </button>
                <button
                  style={{ ...buttonStyle, flex: 1, justifyContent: 'center', opacity: !childName.trim() || !childBirthDate || loading ? 0.5 : 1 }}
                  onClick={handleCreateChild}
                  disabled={!childName.trim() || !childBirthDate || loading}
                >
                  {loading ? "등록 중..." : "등록하기"}
                  <ChevronRight style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === "complete" && (
          <div style={{ width: '100%', maxWidth: '384px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ margin: '0 auto', width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check style={{ width: '40px', height: '40px', color: '#16a34a' }} />
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>준비 완료!</h1>
              <p style={{ color: '#6b7280', margin: 0 }}>
                이제 아이의 소중한 순간을 기록할 준비가 되었습니다.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', background: '#dcfce7', border: '1px solid #bbf7d0' }}>
                <Check style={{ width: '20px', height: '20px', color: '#16a34a' }} />
                <span style={{ fontSize: '14px' }}>가족 그룹 생성 완료</span>
              </div>
              {childName && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', background: '#dcfce7', border: '1px solid #bbf7d0' }}>
                  <Check style={{ width: '20px', height: '20px', color: '#16a34a' }} />
                  <span style={{ fontSize: '14px' }}>{childName} 등록 완료</span>
                </div>
              )}
            </div>

            <button
              style={{ ...buttonStyle, width: '100%', justifyContent: 'center' }}
              onClick={handleComplete}
            >
              시작하기
              <ChevronRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        )}
      </div>

      {/* Step Indicators */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', paddingBottom: '24px' }}>
        {steps.map((step, index) => (
          <div
            key={step.key}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              transition: 'background-color 0.2s',
              background: index <= currentStepIndex ? '#000' : '#e5e7eb'
            }}
          />
        ))}
      </div>
    </div>
  );
}
