// app/register/memberTypes.ts

export type MemberType = 'normal' | 'limit' | 'limit250';

export interface MemberRegisterForm {
  last_name: string;
  first_name: string;
  last_name_kana: string;
  first_name_kana: string;
  mobile: string;
  email: string;
  password: string;
  postal_code: string;
  prefecture: string;
  city: string;
  address: string;
  building: string;
  first_visit_date: string; // "YYYY-MM-DD" or ""
  member_type: MemberType;
  address_service: boolean;
  mail_forwarding: boolean;
}

// フォームの初期値
export const emptyMemberForm: MemberRegisterForm = {
  last_name: '',
  first_name: '',
  last_name_kana: '',
  first_name_kana: '',
  mobile: '',
  email: '',
  password: '',
  postal_code: '',
  prefecture: '',
  city: '',
  address: '',
  building: '',
  first_visit_date: '',
  member_type: 'normal',
  address_service: false,
  mail_forwarding: false,
};

const STORAGE_KEY = 'coworking_register_draft_member';

// 下書きを読み込む
export function loadDraftMember(): MemberRegisterForm | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    // 最低限のマージ（キーが増えても落ちないようにする）
    return { ...emptyMemberForm, ...parsed };
  } catch (e) {
    console.warn('Failed to load draft member', e);
    return null;
  }
}

// 下書きを保存する
export function saveDraftMember(data: MemberRegisterForm) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save draft member', e);
  }
}
