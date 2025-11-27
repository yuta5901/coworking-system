// app/admin/members/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Member = {
  id: number;
  last_name: string;
  first_name: string;
  last_name_kana: string;
  first_name_kana: string;
  email: string;
  mobile: string;
  status: string;
  member_type: string;
  member_type_changed_at?: string | null;
  member_type_ended_at?: string | null;
  address_service?: boolean;
  mail_forwarding?: boolean;
  address_service_started_at?: string | null;
  address_service_ended_at?: string | null;
  mail_forwarding_started_at?: string | null;
  mail_forwarding_ended_at?: string | null;
  akerun_user_id?: string | null;
  stripe_customer_id?: string | null;
  stripe_payment_method_id?: string | null;
  corporation_names?: string[]; // 複数の法人名（将来の拡張用、未設定なら undefined）
  postal_code?: string | null;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  building?: string | null;
  first_visit_date?: string | null;
  registered_at?: string | null;
  left_at?: string | null;
  limit_plan_histories?: LimitPlanHistory[];
  address_option_histories?: AddressOptionHistory[];
};

type LimitPlanHistory = {
  id: number;
  plan_type?: string;
  started_on: string;
  ended_on?: string | null;
  note?: string | null;
};

type AddressOptionHistory = {
  id: number;
  started_on: string;
  ended_on?: string | null;
  note?: string | null;
};

export default function AdminMemberDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newLimitStartedOn, setNewLimitStartedOn] = useState('');
  const [newLimitEndedOn, setNewLimitEndedOn] = useState('');
  const [newLimitNote, setNewLimitNote] = useState('');
  const [isSavingLimitPlan, setIsSavingLimitPlan] = useState(false);
  const [limitPlanError, setLimitPlanError] = useState<string | null>(null);
  const [editingLimitId, setEditingLimitId] = useState<number | null>(null);
  const [editLimitStartedOn, setEditLimitStartedOn] = useState('');
  const [editLimitEndedOn, setEditLimitEndedOn] = useState('');
  const [editLimitNote, setEditLimitNote] = useState('');
  const [isUpdatingLimitPlan, setIsUpdatingLimitPlan] = useState(false);
  const [deletingLimitId, setDeletingLimitId] = useState<number | null>(null);
  const [newLimitPlanType, setNewLimitPlanType] =
    useState<'limit250' | 'limit330'>('limit330');
  const [editLimitPlanType, setEditLimitPlanType] =
    useState<'limit250' | 'limit330'>('limit330');

  // 住所利用オプション履歴用
  const [newAddressStartedOn, setNewAddressStartedOn] = useState('');
  const [newAddressEndedOn, setNewAddressEndedOn] = useState('');
  const [newAddressNote, setNewAddressNote] = useState('');
  const [isSavingAddressOption, setIsSavingAddressOption] = useState(false);
  const [addressOptionError, setAddressOptionError] = useState<string | null>(null);
  const [editingAddressOptionId, setEditingAddressOptionId] = useState<number | null>(
    null,
  );
  const [editAddressStartedOn, setEditAddressStartedOn] = useState('');
  const [editAddressEndedOn, setEditAddressEndedOn] = useState('');
  const [editAddressNote, setEditAddressNote] = useState('');
  const [isUpdatingAddressOption, setIsUpdatingAddressOption] = useState(false);
  const [deletingAddressOptionId, setDeletingAddressOptionId] = useState<
    number | null
  >(null);

  // 住所利用開始/停止のモーダル用
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressModalMode, setAddressModalMode] = useState<'start' | 'stop'>('start');
  const [addressModalStartedOn, setAddressModalStartedOn] = useState('');
  const [addressModalEndedOn, setAddressModalEndedOn] = useState('');
  const [isSavingAddressModal, setIsSavingAddressModal] = useState(false);
  const [addressModalError, setAddressModalError] = useState<string | null>(null);

    // 郵便転送開始/停止のモーダル用
  const [isMailForwardingModalOpen, setIsMailForwardingModalOpen] =
    useState(false);
  const [mailForwardingModalMode, setMailForwardingModalMode] =
    useState<'start' | 'stop'>('start');
  const [mailForwardingModalStartedOn, setMailForwardingModalStartedOn] =
    useState('');
  const [mailForwardingModalEndedOn, setMailForwardingModalEndedOn] =
    useState('');
  const [isSavingMailForwardingModal, setIsSavingMailForwardingModal] =
    useState(false);
  const [mailForwardingModalError, setMailForwardingModalError] = useState<
    string | null
  >(null);

  // 会員編集用（カード単位）
  const [editingMemberSection, setEditingMemberSection] = useState<
    'basic' | 'contact' | 'address' | null
  >(null);
  const isEditingMember = editingMemberSection !== null;
  const [isSavingMember, setIsSavingMember] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [memberEditError, setMemberEditError] = useState<string | null>(null);

  const handleAddAddressOptionHistory = async () => {
    if (!member) return;

    if (!newAddressStartedOn) {
      setAddressOptionError('住所利用の開始日を入力してください');
      return;
    }

    setIsSavingAddressOption(true);
    setAddressOptionError(null);

    try {
      const startedOnDate = newAddressStartedOn;
      const endedOnDate = newAddressEndedOn || null;

      const response = await fetch(
        `http://127.0.0.1:8001/api/members/${member.id}/address-option-histories`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            started_on: startedOnDate,
            ended_on: endedOnDate,
            note: newAddressNote || null,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to create address option history');
      }

      const data = await response.json();
      const created: AddressOptionHistory = data.history ?? data;

      setMember((prev) =>
        prev
          ? {
              ...prev,
              address_option_histories: [
                created,
                ...(prev.address_option_histories ?? []),
              ],
            }
          : prev,
      );

      setNewAddressStartedOn('');
      setNewAddressEndedOn('');
      setNewAddressNote('');
    } catch (e) {
      console.error(e);
      setAddressOptionError('住所利用履歴の追加に失敗しました');
    } finally {
      setIsSavingAddressOption(false);
    }
  };

  const beginEditAddressOptionHistory = (history: AddressOptionHistory) => {
    setEditingAddressOptionId(history.id);

    const started = history.started_on ? history.started_on.slice(0, 10) : '';
    const ended = history.ended_on ? history.ended_on.slice(0, 10) : '';

    setEditAddressStartedOn(started);
    setEditAddressEndedOn(ended);
    setEditAddressNote(history.note ?? '');
    setAddressOptionError(null);
  };

  const cancelEditAddressOptionHistory = () => {
    setEditingAddressOptionId(null);
    setEditAddressStartedOn('');
    setEditAddressEndedOn('');
    setEditAddressNote('');
    setIsUpdatingAddressOption(false);
  };

  const handleUpdateAddressOptionHistory = async () => {
    if (!member || editingAddressOptionId === null) return;

    if (!editAddressStartedOn) {
      setAddressOptionError('住所利用の開始日を入力してください');
      return;
    }

    setIsUpdatingAddressOption(true);
    setAddressOptionError(null);

    try {
      const startedOnDate = editAddressStartedOn;
      const endedOnDate = editAddressEndedOn || null;

      const response = await fetch(
        `http://127.0.0.1:8001/api/address-option-histories/${editingAddressOptionId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            started_on: startedOnDate,
            ended_on: endedOnDate,
            note: editAddressNote || null,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to update address option history');
      }

      const data = await response.json();
      const updated: AddressOptionHistory = data.history ?? data;

      setMember((prev) =>
        prev
          ? {
              ...prev,
              address_option_histories: (prev.address_option_histories ?? []).map(
                (h) => (h.id === updated.id ? updated : h),
              ),
            }
          : prev,
      );

      cancelEditAddressOptionHistory();
    } catch (e) {
      console.error(e);
      setAddressOptionError('住所利用履歴の更新に失敗しました');
    } finally {
      setIsUpdatingAddressOption(false);
    }
  };

  const handleDeleteAddressOptionHistory = async (id: number) => {
    if (!member) return;
    if (!window.confirm('この住所利用履歴を削除しますか？')) {
      return;
    }

    setDeletingAddressOptionId(id);
    setAddressOptionError(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/address-option-histories/${id}`,
        {
          method: 'DELETE',
        },
      );

      if (!response.ok) {
        throw new Error('Failed to delete address option history');
      }

      setMember((prev) =>
        prev
          ? {
              ...prev,
              address_option_histories: (prev.address_option_histories ?? []).filter(
                (h) => h.id !== id,
              ),
            }
          : prev,
      );

      if (editingAddressOptionId === id) {
        cancelEditAddressOptionHistory();
      }
    } catch (e) {
      console.error(e);
      setAddressOptionError('住所利用履歴の削除に失敗しました');
    } finally {
      setDeletingAddressOptionId(null);
    }
  };

  // プラン変更用（通常 ↔ リミット）
  const [changeToLimitDate, setChangeToLimitDate] = useState('');
  const [changeToLimitNote, setChangeToLimitNote] = useState('');
  const [isChangingToLimit, setIsChangingToLimit] = useState(false);

  const [changeToNormalDate, setChangeToNormalDate] = useState('');
  const [isChangingToNormal, setIsChangingToNormal] = useState(false);
  const [changePlanError, setChangePlanError] = useState<string | null>(null);
  const [changePlanType, setChangePlanType] =
    useState<'limit250' | 'limit330'>('limit330');

  // 会員プラン情報・リミットプラン履歴の編集モード
  const [isEditingPlanInfo, setIsEditingPlanInfo] = useState(false);
  const [isEditingLimitPlanSection, setIsEditingLimitPlanSection] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchMember = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`http://127.0.0.1:8001/api/members/${id}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.status}`);
        }
        const data = await res.json();
        setMember(data.member ?? null);
      } catch (e: any) {
        console.error(e);
        setError(e.message ?? 'エラーが発生しました');
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  const formatDateTime = (value?: string | null) => {
    if (!value) return '-';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      return d.toLocaleString('ja-JP');
    } catch {
      return value;
    }
  };

  const formatDate = (value?: string | null) => {
    if (!value) return '-';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      return d.toLocaleDateString('ja-JP');
    } catch {
      return value;
    }
  };

  const formatMemberType = (value: string) => {
    switch (value) {
      case 'normal':
        return '通常会員';
      case 'limit250':
        return 'リミット250会員';
      case 'limit330':
      case 'limit': // 既存データとの後方互換用
        return 'リミット330会員';
      default:
        return value;
    }
  };
  const formatLimitPlanType = (value?: string | null) => {
    switch (value) {
      case 'limit250':
        return 'リミット250';
      case 'limit330':
      case 'limit':
        return 'リミット330';
      default:
        return value ?? '-';
    }
  };

  const formatStatus = (value: string) => {
    switch (value) {
      case 'active':
        return '在籍';
      case 'inactive':
        return '休会';
      case 'left':
        return '退会';
      default:
        return value;
    }
  };

    const handleAddLimitPlanHistory = async () => {
    if (!member) return;

    if (!newLimitStartedOn) {
      setLimitPlanError('入会日を入力してください');
      return;
    }

    setIsSavingLimitPlan(true);
    setLimitPlanError(null);

    try {
      // input type="date" から "YYYY-MM-DD" が入る想定
      const startedOnDate = newLimitStartedOn;
      const endedOnDate = newLimitEndedOn || null;

      const response = await fetch(
        `http://127.0.0.1:8001/api/members/${member.id}/limit-plan-histories`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan_type: newLimitPlanType,
            started_on: startedOnDate,
            ended_on: endedOnDate,
            note: newLimitNote || null,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to create limit plan history');
      }

      const data = await response.json();
      const created = data.history ?? data;

      setMember((prev) =>
        prev
          ? {
              ...prev,
              limit_plan_histories: [created, ...(prev.limit_plan_histories ?? [])],
            }
          : prev,
      );

      // フォームをクリア
      setNewLimitStartedOn('');
      setNewLimitEndedOn('');
      setNewLimitNote('');
    } catch (e) {
      console.error(e);
      setLimitPlanError('リミットプラン履歴の追加に失敗しました');
    } finally {
      setIsSavingLimitPlan(false);
    }
  };

  const beginEditLimitPlanHistory = (history: LimitPlanHistory) => {
    setEditingLimitId(history.id);

    // "YYYY-MM-DD" 形式をそのまま input[type=date] 用に使用
    const started = history.started_on ? history.started_on.slice(0, 10) : '';
    const ended = history.ended_on ? history.ended_on.slice(0, 10) : '';
    const planType: 'limit250' | 'limit330' =
      history.plan_type === 'limit250' ? 'limit250' : 'limit330';

    setEditLimitStartedOn(started);
    setEditLimitEndedOn(ended);
    setEditLimitPlanType(planType);
    setEditLimitNote(history.note ?? '');
    setLimitPlanError(null);
  };

  const cancelEditLimitPlanHistory = () => {
    setEditingLimitId(null);
    setEditLimitStartedOn('');
    setEditLimitEndedOn('');
    setEditLimitNote('');
    setIsUpdatingLimitPlan(false);
  };

  const handleUpdateLimitPlanHistory = async () => {
    if (!member || editingLimitId === null) return;

    if (!editLimitStartedOn) {
      setLimitPlanError('入会日を入力してください');
      return;
    }

    setIsUpdatingLimitPlan(true);
    setLimitPlanError(null);

    try {
      const startedOnDate = editLimitStartedOn;
      const endedOnDate = editLimitEndedOn || null;

      const response = await fetch(
        `http://127.0.0.1:8001/api/limit-plan-histories/${editingLimitId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan_type: editLimitPlanType,
            started_on: startedOnDate,
            ended_on: endedOnDate,
            note: editLimitNote || null,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to update limit plan history');
      }

      const data = await response.json();
      const updated = data.history ?? data;

      setMember((prev) =>
        prev
          ? {
              ...prev,
              limit_plan_histories: (prev.limit_plan_histories ?? []).map((h) =>
                h.id === updated.id ? updated : h,
              ),
            }
          : prev,
      );

      cancelEditLimitPlanHistory();
    } catch (e) {
      console.error(e);
      setLimitPlanError('リミットプラン履歴の更新に失敗しました');
    } finally {
      setIsUpdatingLimitPlan(false);
    }
  };

  const handleDeleteLimitPlanHistory = async (id: number) => {
    if (!member) return;
    if (!window.confirm('このリミットプラン履歴を削除しますか？')) {
      return;
    }

    setDeletingLimitId(id);
    setLimitPlanError(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/limit-plan-histories/${id}`,
        {
          method: 'DELETE',
        },
      );

      if (!response.ok) {
        throw new Error('Failed to delete limit plan history');
      }

      setMember((prev) =>
        prev
          ? {
              ...prev,
              limit_plan_histories: (prev.limit_plan_histories ?? []).filter(
                (h) => h.id !== id,
              ),
            }
          : prev,
      );

      if (editingLimitId === id) {
        cancelEditLimitPlanHistory();
      }
    } catch (e) {
      console.error(e);
      setLimitPlanError('リミットプラン履歴の削除に失敗しました');
    } finally {
      setDeletingLimitId(null);
    }
  };

  const handleChangeToLimit = async () => {
    if (!member) return;

    if (!changeToLimitDate) {
      setChangePlanError('リミットの入会日を入力してください');
      return;
    }

    setIsChangingToLimit(true);
    setChangePlanError(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/members/${member.id}/change-to-limit`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan_type: changePlanType,
            started_on: changeToLimitDate,
            note: changeToLimitNote || null,
          }),
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        console.error('change-to-limit API error', response.status, data);
        setChangePlanError(
          (data && (data.message as string)) ||
            'リミット会員への変更に失敗しました',
        );
        return;
      }

      const updatedMember: Member = data?.member ?? member;

      // バックエンドから返ってきた member（limit_plan_histories 含む）をそのまま採用する
      setMember(updatedMember);

      // フォームをクリア
      setChangeToLimitDate('');
      setChangeToLimitNote('');
    } catch (e) {
      console.error(e);
      setChangePlanError('リミット会員への変更に失敗しました');
    } finally {
      setIsChangingToLimit(false);
    }
  };

  const handleChangeToNormal = async () => {
    if (!member) return;

    if (!changeToNormalDate) {
      setChangePlanError('通常会員に戻す退会日を入力してください');
      return;
    }

    setIsChangingToNormal(true);
    setChangePlanError(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/members/${member.id}/change-to-normal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ended_on: changeToNormalDate,
          }),
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        console.error('change-to-normal API error', response.status, data);
        setChangePlanError(
          (data && (data.message as string)) ||
            '通常会員への変更に失敗しました',
        );
        return;
      }

      const updatedMember: Member = data?.member ?? member;

      // バックエンドから返ってきた member をそのまま採用する
      setMember(updatedMember);

      setChangeToNormalDate('');
    } catch (e) {
      console.error(e);
      setChangePlanError('通常会員への変更に失敗しました');
    } finally {
      setIsChangingToNormal(false);
    }
  };

  const formatBooleanJa = (value?: boolean) => {
    if (value === undefined || value === null) return '-';
    return value ? '利用中' : '未利用';
  };

  const formatYearMonthJa = (value?: string | null) => {
    if (!value) return '-';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = d.getDate();
      return `${y}年${m}月${day}日`;
    } catch {
      return value;
    }
  };

  const formatFullAddress = (m: Member) => {
    const parts = [m.prefecture, m.city, m.address, m.building].filter(Boolean);
    return parts.length > 0 ? parts.join('') : '-';
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const hasFutureAddressEnd =
    !!(
      member?.address_service_ended_at &&
      member.address_service_ended_at.slice(0, 10) > todayStr
    );
  const hasFutureMailForwardEnd =
    !!(
      member?.mail_forwarding_ended_at &&
      member.mail_forwarding_ended_at.slice(0, 10) > todayStr
    );

    const getOptionStatusText = (
    flag: boolean,
    startedAt?: string | null,
    endedAt?: string | null,
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const started = startedAt ? startedAt.slice(0, 10) : null;
    const ended = endedAt ? endedAt.slice(0, 10) : null;

    // 開始日が未来なら「利用予定」
    if (started && started > today) {
      return '利用予定';
    }

    // 終了日が過去なら「未利用」
    if (ended && ended < today) {
      return '未利用';
    }

    // それ以外はフラグに従う
    return flag ? '利用中' : '未利用';
  };

  // 住所利用設定モーダルを開く
  const openAddressOptionModal = (mode: 'start' | 'stop') => {
    if (!member) return;

    setAddressModalMode(mode);
    setAddressModalError(null);

    if (mode === 'start') {
      const today = new Date().toISOString().slice(0, 10);
      setAddressModalStartedOn(
        member.address_service_started_at
          ? member.address_service_started_at.slice(0, 10)
          : today,
      );
      setAddressModalEndedOn(
        member.address_service_ended_at
          ? member.address_service_ended_at.slice(0, 10)
          : '',
      );
    } else {
      // 停止モード：開始日は補正用、終了日は既存値があれば初期表示
      setAddressModalStartedOn(
        member.address_service_started_at
          ? member.address_service_started_at.slice(0, 10)
          : '',
      );
      setAddressModalEndedOn(
        member.address_service_ended_at
          ? member.address_service_ended_at.slice(0, 10)
          : '',
      );
    }

    setIsAddressModalOpen(true);
  };

  const closeAddressOptionModal = () => {
    setIsAddressModalOpen(false);
    setAddressModalError(null);
  };

  // モーダル保存（開始 or 停止）
  const handleSaveAddressOption = async () => {
    if (!member) return;

    const isStart = addressModalMode === 'start';

    // バリデーション
    if (isStart && !addressModalStartedOn) {
      setAddressModalError('開始日を入力してください');
      return;
    }
    if (!isStart && !addressModalEndedOn) {
      setAddressModalError('終了日を入力してください');
      return;
    }

    setIsSavingAddressModal(true);
    setAddressModalError(null);

    try {
      let body: any = {};

      if (isStart) {
        // 住所利用開始：フラグON ＋ 開始日必須、終了日は任意
        body = {
          address_service: true,
          address_service_started_at:
            addressModalStartedOn || new Date().toISOString().slice(0, 10),
          address_service_ended_at: addressModalEndedOn || null,
        };
      } else {
        // 停止：終了日が「今日以前」の場合はすぐにフラグを OFF
        // 未来日の場合はフラグはそのままにして、終了日のみ登録（将来のバッチで OFF にする想定）
        const today = new Date().toISOString().slice(0, 10);
        const shouldTurnOffNow =
          addressModalEndedOn && addressModalEndedOn <= today;

        body = {
          address_service: shouldTurnOffNow ? false : member.address_service,
          address_service_started_at:
            addressModalStartedOn || member.address_service_started_at,
          address_service_ended_at: addressModalEndedOn,
        };
      }

      const res = await fetch(`http://127.0.0.1:8001/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error('Failed to update address option');
      }

      const data = await res.json();
      setMember(data.member ?? member);
      closeAddressOptionModal();
    } catch (e) {
      console.error(e);
      setAddressModalError('住所利用オプションの更新に失敗しました');
    } finally {
      setIsSavingAddressModal(false);
    }
  };

  // 郵便転送設定モーダルを開く
  const openMailForwardingModal = (mode: 'start' | 'stop') => {
    if (!member) return;

    setMailForwardingModalMode(mode);
    setMailForwardingModalError(null);

    if (mode === 'start') {
      const today = new Date().toISOString().slice(0, 10);
      setMailForwardingModalStartedOn(
        member.mail_forwarding_started_at
          ? member.mail_forwarding_started_at.slice(0, 10)
          : today,
      );
      setMailForwardingModalEndedOn(
        member.mail_forwarding_ended_at
          ? member.mail_forwarding_ended_at.slice(0, 10)
          : '',
      );
    } else {
      // 停止モード
      setMailForwardingModalStartedOn(
        member.mail_forwarding_started_at
          ? member.mail_forwarding_started_at.slice(0, 10)
          : '',
      );
      setMailForwardingModalEndedOn(
        member.mail_forwarding_ended_at
          ? member.mail_forwarding_ended_at.slice(0, 10)
          : '',
      );
    }

    setIsMailForwardingModalOpen(true);
  };

  const closeMailForwardingModal = () => {
    setIsMailForwardingModalOpen(false);
    setMailForwardingModalError(null);
  };

  // 郵便転送モーダル保存（開始 or 停止）
  const handleSaveMailForwardingOption = async () => {
    if (!member) return;

    const isStart = mailForwardingModalMode === 'start';

    // バリデーション
    if (isStart && !mailForwardingModalStartedOn) {
      setMailForwardingModalError('開始日を入力してください');
      return;
    }
    if (!isStart && !mailForwardingModalEndedOn) {
      setMailForwardingModalError('終了日を入力してください');
      return;
    }

    setIsSavingMailForwardingModal(true);
    setMailForwardingModalError(null);

    try {
      let body: any = {};

      if (isStart) {
        // 郵便転送開始：フラグON ＋ 開始日必須、終了日は任意
        body = {
          mail_forwarding: true,
          mail_forwarding_started_at:
            mailForwardingModalStartedOn || new Date().toISOString().slice(0, 10),
          mail_forwarding_ended_at: mailForwardingModalEndedOn || null,
        };
      } else {
        // 停止：終了日が「今日以前」の場合はすぐにフラグを OFF
        // 未来日の場合はフラグはそのままにして、終了日のみ登録（将来のバッチで OFF にする想定）
        const today = new Date().toISOString().slice(0, 10);
        const shouldTurnOffNow =
          mailForwardingModalEndedOn && mailForwardingModalEndedOn <= today;

        body = {
          mail_forwarding: shouldTurnOffNow ? false : member.mail_forwarding,
          mail_forwarding_started_at:
            mailForwardingModalStartedOn || member.mail_forwarding_started_at,
          mail_forwarding_ended_at: mailForwardingModalEndedOn,
        };
      }

      const res = await fetch(`http://127.0.0.1:8001/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error('Failed to update mail forwarding option');
      }

      const data = await res.json();
      setMember(data.member ?? member);
      closeMailForwardingModal();
    } catch (e) {
      console.error(e);
      setMailForwardingModalError('郵便転送オプションの更新に失敗しました');
    } finally {
      setIsSavingMailForwardingModal(false);
    }
  };

  // 会員編集ヘルパー（カード単位）
  const beginEditMember = (section: 'basic' | 'contact' | 'address') => {
    if (!member) return;
    setEditMember({ ...member });
    setMemberEditError(null);
    setEditingMemberSection(section);
  };

  const cancelEditMember = () => {
    setEditingMemberSection(null);
    setEditMember(null);
    setMemberEditError(null);
  };

  const handleEditMemberFieldChange = (
    field: keyof Member,
    value: string | string[] | null,
  ) => {
    setEditMember((prev) => (prev ? { ...prev, [field]: value as any } : prev));
  };

  const handleEditCorporationNameChange = (index: number, value: string) => {
    setEditMember((prev) => {
      if (!prev) return prev;
      const list = [...(prev.corporation_names ?? [])];
      if (index >= list.length) {
        list.push(value);
      } else {
        list[index] = value;
      }
      return {
        ...prev,
        corporation_names: list,
      };
    });
  };

  const handleAddCorporationName = () => {
    setEditMember((prev) => {
      if (!prev) return prev;
      const list = [...(prev.corporation_names ?? [])];
      list.push('');
      return {
        ...prev,
        corporation_names: list,
      };
    });
  };

  const handleRemoveCorporationName = (index: number) => {
    setEditMember((prev) => {
      if (!prev) return prev;
      const list = [...(prev.corporation_names ?? [])];
      list.splice(index, 1);
      return {
        ...prev,
        corporation_names: list.length > 0 ? list : undefined,
      };
    });
  };

  const handleSaveMemberProfile = async () => {
    if (!member || !editMember) return;

    setIsSavingMember(true);
    setMemberEditError(null);

    try {
      const res = await fetch(`http://127.0.0.1:8001/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          last_name: editMember.last_name,
          first_name: editMember.first_name,
          last_name_kana: editMember.last_name_kana,
          first_name_kana: editMember.first_name_kana,
          email: editMember.email,
          mobile: editMember.mobile,
          corporation_names: editMember.corporation_names,
          postal_code: editMember.postal_code,
          prefecture: editMember.prefecture,
          city: editMember.city,
          address: editMember.address,
          building: editMember.building,
          akerun_user_id: editMember.akerun_user_id,
          stripe_customer_id: editMember.stripe_customer_id,
          stripe_payment_method_id: editMember.stripe_payment_method_id,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message =
          (data && (data.message as string)) || '会員情報の更新に失敗しました';
        throw new Error(message);
      }

      const updatedMember: Member = data?.member ?? editMember;
      setMember(updatedMember);
      setEditMember(null);
      setEditingMemberSection(null);
    } catch (e: any) {
      console.error(e);
      setMemberEditError(e.message ?? '会員情報の更新に失敗しました');
    } finally {
      setIsSavingMember(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f3f4f6',
        padding: '32px 0',
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 16px',
        }}
      >
        <button
          type="button"
          onClick={() => router.push('/admin/members')}
          style={{
            marginBottom: 16,
            padding: '6px 12px',
            borderRadius: 9999,
            border: '1px solid #ddd',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          ← 会員一覧に戻る
        </button>


      {loading && <p>読み込み中...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !member && !error && <p>会員情報が見つかりませんでした。</p>}

      {member && (
        <div
          style={{
            borderRadius: 12,
            border: '1px solid #e5e7eb',
            padding: 24,
            background: '#fff',
            boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
          }}
        >
          {/* ヒーローヘッダー */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 24,
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {member.last_name} {member.first_name}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: '#6b7280',
                  marginTop: 4,
                }}
              >
                会員ID：{member.id}
                {member.corporation_names && member.corporation_names.length > 0
                  ? ` ／ ${member.corporation_names.join(' / ')}`
                  : ''}
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                justifyContent: 'flex-end',
              }}
            >
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 9999,
                  border: '1px solid #bbf7d0',
                  background: '#dcfce7',
                  fontSize: 12,
                }}
              >
                {formatStatus(member.status)}
              </span>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 9999,
                  border: '1px solid #bfdbfe',
                  background: '#dbeafe',
                  fontSize: 12,
                }}
              >
                {formatMemberType(member.member_type)}
              </span>
              {member.address_service && (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    border: '1px solid #fde68a',
                    background: '#fef9c3',
                    fontSize: 12,
                  }}
                >
                  住所利用
                </span>
              )}
              {member.mail_forwarding && (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    border: '1px solid #fecaca',
                    background: '#fee2e2',
                    fontSize: 12,
                  }}
                >
                  郵便転送
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gap: 20,
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              alignItems: 'flex-start',
            }}
          >
            {/* 左カラム：基本情報 */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              {/* 基本情報 */}
              <section style={sectionCardStyle}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#111827',
                    }}
                  >
                    基本情報
                  </h2>
                  {!isEditingMember && (
                    <button
                      type="button"
                      onClick={() => beginEditMember('basic')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 9999,
                        border: '1px solid #d1d5db',
                        background: '#fff',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      編集
                    </button>
                  )}
                </div>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: 14,
                  }}
                >
                  <tbody>
                    <tr>
                      <th style={thStyle}>会員ID</th>
                      <td style={tdStyle}>{member.id}</td>
                    </tr>
                    <tr>
                      <th style={thStyle}>姓</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'basic' && editMember ? (
                          <input
                            type="text"
                            value={editMember.last_name}
                            onChange={(e) =>
                              handleEditMemberFieldChange('last_name', e.target.value)
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.last_name
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th style={thStyle}>名</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'basic' && editMember ? (
                          <input
                            type="text"
                            value={editMember.first_name}
                            onChange={(e) =>
                              handleEditMemberFieldChange('first_name', e.target.value)
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.first_name
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th style={thStyle}>セイ（カナ）</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'basic' && editMember ? (
                          <input
                            type="text"
                            value={editMember.last_name_kana}
                            onChange={(e) =>
                              handleEditMemberFieldChange(
                                'last_name_kana',
                                e.target.value,
                              )
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.last_name_kana
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th style={thStyle}>メイ（カナ）</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'basic' && editMember ? (
                          <input
                            type="text"
                            value={editMember.first_name_kana}
                            onChange={(e) =>
                              handleEditMemberFieldChange(
                                'first_name_kana',
                                e.target.value,
                              )
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.first_name_kana
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th style={thStyle}>法人名</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'basic' && editMember ? (
                          <div
                            style={{
                              display: 'grid',
                              gap: 4,
                            }}
                          >
                            {(editMember.corporation_names &&
                            editMember.corporation_names.length > 0
                              ? editMember.corporation_names
                              : ['']
                            ).map((name, index) => (
                              <div
                                key={index}
                                style={{
                                  display: 'flex',
                                  gap: 4,
                                }}
                              >
                                <input
                                  type="text"
                                  value={name}
                                  onChange={(e) =>
                                    handleEditCorporationNameChange(
                                      index,
                                      e.target.value,
                                    )
                                  }
                                  style={{
                                    flex: 1,
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                                {(editMember.corporation_names?.length ?? 0) > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveCorporationName(index)
                                    }
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: 9999,
                                      border: '1px solid #d1d5db',
                                      background: '#fff',
                                      fontSize: 11,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    削除
                                  </button>
                                )}
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={handleAddCorporationName}
                              style={{
                                marginTop: 4,
                                padding: '4px 8px',
                                borderRadius: 9999,
                                border: '1px solid #d1d5db',
                                background: '#fff',
                                fontSize: 11,
                                cursor: 'pointer',
                                alignSelf: 'flex-start',
                              }}
                            >
                              + 法人名を追加
                            </button>
                          </div>
                        ) : member.corporation_names &&
                          member.corporation_names.length > 0 ? (
                          member.corporation_names.join(' / ')
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
                {editingMemberSection === 'basic' && (
                  <>
                    {memberEditError && (
                      <div
                        style={{
                          marginTop: 8,
                          fontSize: 12,
                          color: '#b91c1c',
                        }}
                      >
                        {memberEditError}
                      </div>
                    )}
                    <div
                      style={{
                        marginTop: 12,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 8,
                      }}
                    >
                      <button
                        type="button"
                        onClick={cancelEditMember}
                        disabled={isSavingMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          fontSize: 12,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        キャンセル
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveMemberProfile}
                        disabled={isSavingMember || !editMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: 'none',
                          background: isSavingMember ? '#d1d5db' : '#2563eb',
                          color: '#fff',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {isSavingMember ? '保存中...' : '変更を保存'}
                      </button>
                    </div>
                  </>
                )}
              </section>
            </div>

            {/* 右カラム：連絡先 + 住所 */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              {/* 連絡先 */}
              <section style={sectionCardStyle}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#111827',
                    }}
                  >
                    連絡先
                  </h2>
                  {!isEditingMember && (
                    <button
                      type="button"
                      onClick={() => beginEditMember('contact')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 9999,
                        border: '1px solid #d1d5db',
                        background: '#fff',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      編集
                    </button>
                  )}
                </div>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: 14,
                  }}
                >
                  <tbody>
                    <tr>
                      <th style={thStyle}>メールアドレス</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'contact' && editMember ? (
                          <input
                            type="email"
                            value={editMember.email}
                            onChange={(e) =>
                              handleEditMemberFieldChange('email', e.target.value)
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.email
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th style={thStyle}>携帯番号</th>
                      <td style={tdStyle}>
                        {editingMemberSection === 'contact' && editMember ? (
                          <input
                            type="tel"
                            value={editMember.mobile}
                            onChange={(e) =>
                              handleEditMemberFieldChange('mobile', e.target.value)
                            }
                            style={{
                              width: '100%',
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        ) : (
                          member.mobile
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
                {editingMemberSection === 'contact' && (
                  <>
                    {memberEditError && (
                      <div
                        style={{
                          marginTop: 8,
                          fontSize: 12,
                          color: '#b91c1c',
                        }}
                      >
                        {memberEditError}
                      </div>
                    )}
                    <div
                      style={{
                        marginTop: 12,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 8,
                      }}
                    >
                      <button
                        type="button"
                        onClick={cancelEditMember}
                        disabled={isSavingMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          fontSize: 12,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        キャンセル
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveMemberProfile}
                        disabled={isSavingMember || !editMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: 'none',
                          background: isSavingMember ? '#d1d5db' : '#2563eb',
                          color: '#fff',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {isSavingMember ? '保存中...' : '変更を保存'}
                      </button>
                    </div>
                  </>
                )}
              </section>

              {/* 住所（連絡先の下に配置） */}
              <section style={sectionCardStyle}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#111827',
                    }}
                  >
                    住所
                  </h2>
                  {!isEditingMember && (
                    <button
                      type="button"
                      onClick={() => beginEditMember('address')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 9999,
                        border: '1px solid #d1d5db',
                        background: '#fff',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      編集
                    </button>
                  )}
                </div>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: 14,
                  }}
                >
                  <tbody>
                    {editingMemberSection === 'address' && editMember ? (
                      <>
                        <tr>
                          <th style={thStyle}>郵便番号</th>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              value={editMember.postal_code ?? ''}
                              onChange={(e) =>
                                handleEditMemberFieldChange(
                                  'postal_code',
                                  e.target.value,
                                )
                              }
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                borderRadius: 4,
                                border: '1px solid #d1d5db',
                                fontSize: 12,
                              }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <th style={thStyle}>都道府県</th>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              value={editMember.prefecture ?? ''}
                              onChange={(e) =>
                                handleEditMemberFieldChange(
                                  'prefecture',
                                  e.target.value,
                                )
                              }
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                borderRadius: 4,
                                border: '1px solid #d1d5db',
                                fontSize: 12,
                              }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <th style={thStyle}>市区町村</th>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              value={editMember.city ?? ''}
                              onChange={(e) =>
                                handleEditMemberFieldChange('city', e.target.value)
                              }
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                borderRadius: 4,
                                border: '1px solid #d1d5db',
                                fontSize: 12,
                              }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <th style={thStyle}>番地</th>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              value={editMember.address ?? ''}
                              onChange={(e) =>
                                handleEditMemberFieldChange('address', e.target.value)
                              }
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                borderRadius: 4,
                                border: '1px solid #d1d5db',
                                fontSize: 12,
                              }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <th style={thStyle}>建物名・部屋番号</th>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              value={editMember.building ?? ''}
                              onChange={(e) =>
                                handleEditMemberFieldChange('building', e.target.value)
                              }
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                borderRadius: 4,
                                border: '1px solid #d1d5db',
                                fontSize: 12,
                              }}
                            />
                          </td>
                        </tr>
                      </>
                    ) : (
                      <>
                        <tr>
                          <th style={thStyle}>郵便番号</th>
                          <td style={tdStyle}>
                            {member.postal_code ? `〒${member.postal_code}` : '-'}
                          </td>
                        </tr>
                        <tr>
                          <th style={thStyle}>住所</th>
                          <td style={tdStyle}>{formatFullAddress(member)}</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
                {editingMemberSection === 'address' && (
                  <>
                    {memberEditError && (
                      <div
                        style={{
                          marginTop: 8,
                          fontSize: 12,
                          color: '#b91c1c',
                        }}
                      >
                        {memberEditError}
                      </div>
                    )}
                    <div
                      style={{
                        marginTop: 12,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 8,
                      }}
                    >
                      <button
                        type="button"
                        onClick={cancelEditMember}
                        disabled={isSavingMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          fontSize: 12,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        キャンセル
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveMemberProfile}
                        disabled={isSavingMember || !editMember}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9999,
                          border: 'none',
                          background: isSavingMember ? '#d1d5db' : '#2563eb',
                          color: '#fff',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: isSavingMember ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {isSavingMember ? '保存中...' : '変更を保存'}
                      </button>
                    </div>
                  </>
                )}
              </section>
            </div>

            {/* 会員プラン情報 */}
            <section
              style={{
                ...sectionCardStyle,
                gridColumn: '1 / -1',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <h2
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  会員プラン情報
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditingPlanInfo((prev) => !prev)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  {isEditingPlanInfo ? '編集を終了' : '編集'}
                </button>
              </div>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <tbody>
                  <tr>
                    <th style={thStyle}>ステータス</th>
                    <td style={tdStyle}>{formatStatus(member.status)}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>会員種別</th>
                    <td style={tdStyle}>{formatMemberType(member.member_type)}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>プラン開始日</th>
                    <td style={tdStyle}>
                      {formatDate(member.member_type_changed_at)}
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>プラン終了日</th>
                    <td style={tdStyle}>
                      {formatDate(member.member_type_ended_at)}
                    </td>
                  </tr>
                </tbody>
              </table>
              {isEditingPlanInfo && (
                <>
                  {changePlanError && (
                    <div
                      style={{ marginTop: 8, fontSize: 12, color: '#b91c1c' }}
                    >
                      {changePlanError}
                    </div>
                  )}

                  {/* プラン変更操作 */}
                  <div
                    id="plan-change-section"
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: '1px solid #e5e7eb',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    {member.member_type === 'normal' && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 12,
                          alignItems: 'center',
                          fontSize: 12,
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>リミット会員に変更</span>
                        <label>
                          プラン
                          <select
                            value={changePlanType}
                            onChange={(e) =>
                              setChangePlanType(
                                e.target.value as 'limit250' | 'limit330',
                              )
                            }
                            style={{
                              marginLeft: 4,
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          >
                            <option value="limit250">リミット250</option>
                            <option value="limit330">リミット330</option>
                          </select>
                        </label>
                        <label>
                          入会日
                          <input
                            type="date"
                            value={changeToLimitDate}
                            onChange={(e) => setChangeToLimitDate(e.target.value)}
                            style={{
                              marginLeft: 4,
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        </label>
                        <label>
                          備考（任意）
                          <input
                            type="text"
                            value={changeToLimitNote}
                            onChange={(e) => setChangeToLimitNote(e.target.value)}
                            style={{
                              marginLeft: 4,
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                              minWidth: 240,
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleChangeToLimit}
                          disabled={isChangingToLimit || !changeToLimitDate}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 9999,
                            border: 'none',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor:
                              isChangingToLimit || !changeToLimitDate
                                ? 'not-allowed'
                                : 'pointer',
                            background:
                              isChangingToLimit || !changeToLimitDate
                                ? '#d1d5db'
                                : '#2563eb',
                            color: '#fff',
                          }}
                        >
                          {isChangingToLimit ? '変更中...' : 'リミットに変更'}
                        </button>
                      </div>
                    )}

                    {(member.member_type === 'limit250' ||
                      member.member_type === 'limit330' ||
                      member.member_type === 'limit') && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 12,
                          alignItems: 'center',
                          fontSize: 12,
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>通常会員に戻す</span>
                        <label>
                          退会日
                          <input
                            type="date"
                            value={changeToNormalDate}
                            onChange={(e) => setChangeToNormalDate(e.target.value)}
                            style={{
                              marginLeft: 4,
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid #d1d5db',
                              fontSize: 12,
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleChangeToNormal}
                          disabled={isChangingToNormal || !changeToNormalDate}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 9999,
                            border: 'none',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor:
                              isChangingToNormal || !changeToNormalDate
                                ? 'not-allowed'
                                : 'pointer',
                            background:
                              isChangingToNormal || !changeToNormalDate
                                ? '#d1d5db'
                                : '#16a34a',
                            color: '#fff',
                          }}
                        >
                          {isChangingToNormal ? '変更中...' : '通常会員に戻す'}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>

            {/* リミットプラン履歴 */}
            <section
              style={{
                ...sectionCardStyle,
                gridColumn: '1 / -1',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <h2
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  リミットプラン履歴
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setIsEditingLimitPlanSection((prev) => !prev)
                  }
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  {isEditingLimitPlanSection ? '編集を終了' : '編集'}
                </button>
              </div>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr>
                    <th style={thStyle}>プラン</th>
                    <th style={thStyle}>入会日</th>
                    <th style={thStyle}>退会日</th>
                    <th style={thStyle}>備考</th>
                    {isEditingLimitPlanSection && <th style={thStyle}>操作</th>}
                  </tr>
                </thead>
                <tbody>
                  {member.limit_plan_histories && member.limit_plan_histories.length > 0 ? (
                    member.limit_plan_histories
                      .slice()
                      .sort((a, b) => {
                        const aStart = new Date(a.started_on).getTime();
                        const bStart = new Date(b.started_on).getTime();
                        return bStart - aStart; // 開始日の新しい順
                      })
                      .map((history) => {
                        const isEditingRow = editingLimitId === history.id;

                        if (isEditingLimitPlanSection && isEditingRow) {
                          return (
                            <tr key={history.id}>
                              <td style={tdStyle}>
                                <select
                                  value={editLimitPlanType}
                                  onChange={(e) =>
                                    setEditLimitPlanType(
                                      e.target.value as 'limit250' | 'limit330',
                                    )
                                  }
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                >
                                  <option value="limit250">リミット250</option>
                                  <option value="limit330">リミット330</option>
                                </select>
                              </td>
                              <td style={tdStyle}>
                                <input
                                  type="date"
                                  value={editLimitStartedOn}
                                  onChange={(e) => setEditLimitStartedOn(e.target.value)}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <input
                                  type="date"
                                  value={editLimitEndedOn}
                                  onChange={(e) => setEditLimitEndedOn(e.target.value)}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <input
                                  type="text"
                                  value={editLimitNote}
                                  onChange={(e) => setEditLimitNote(e.target.value)}
                                  style={{
                                    width: '100%',
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <button
                                  type="button"
                                  onClick={handleUpdateLimitPlanHistory}
                                  disabled={isUpdatingLimitPlan}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: 'none',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    marginRight: 8,
                                    cursor: isUpdatingLimitPlan ? 'not-allowed' : 'pointer',
                                    background: isUpdatingLimitPlan ? '#d1d5db' : '#16a34a',
                                    color: '#fff',
                                  }}
                                >
                                  {isUpdatingLimitPlan ? '保存中...' : '保存'}
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditLimitPlanHistory}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    background: '#fff',
                                    cursor: 'pointer',
                                  }}
                                >
                                  キャンセル
                                </button>
                              </td>
                            </tr>
                          );
                        }

                        const isActiveLimitHistory =
                          !history.ended_on &&
                          (member.member_type === 'limit250' ||
                            member.member_type === 'limit330' ||
                            member.member_type === 'limit');
                        const isDeleting = deletingLimitId === history.id;
                        const isDeleteDisabled = isDeleting || isActiveLimitHistory;

                        return (
                          <tr key={history.id}>
                            <td style={tdStyle}>
                              {formatLimitPlanType(history.plan_type)}
                            </td>
                            <td style={tdStyle}>{formatYearMonthJa(history.started_on)}</td>
                            <td style={tdStyle}>
                              {history.ended_on ? formatYearMonthJa(history.ended_on) : '-'}
                            </td>
                            <td style={tdStyle}>{history.note ?? '-'}</td>
                            {isEditingLimitPlanSection && (
                              <td style={tdStyle}>
                                <button
                                  type="button"
                                  onClick={() => beginEditLimitPlanHistory(history)}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    marginRight: 8,
                                    background: '#fff',
                                    cursor: 'pointer',
                                  }}
                                >
                                  編集
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteLimitPlanHistory(history.id)
                                  }
                                  disabled={isDeleteDisabled}
                                  title={
                                    isActiveLimitHistory
                                      ? '現在のリミット利用中の履歴は削除できません'
                                      : undefined
                                  }
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: 'none',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: isDeleteDisabled
                                      ? 'not-allowed'
                                      : 'pointer',
                                    background: isDeleteDisabled ? '#d1d5db' : '#dc2626',
                                    color: '#fff',
                                  }}
                                >
                                  {isDeleting
                                    ? '削除中...'
                                    : isActiveLimitHistory
                                    ? '削除不可'
                                    : '削除'}
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })
                  ) : (
                    <tr>
                      <td style={tdStyle} colSpan={5}>
                        リミットプランの履歴はありません。
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* リミットプラン履歴追加フォーム */}
              {isEditingLimitPlanSection && (
                <div
                  id="limit-plan-history-form"
                  style={{
                    marginTop: 16,
                    paddingTop: 12,
                    borderTop: '1px solid #e5e7eb',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      marginBottom: 4,
                    }}
                  >
                    リミットプラン履歴を追加
                  </div>
                  {limitPlanError && (
                    <div
                      style={{ fontSize: 12, color: '#b91c1c' }}
                    >
                      {limitPlanError}
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                      alignItems: 'center',
                    }}
                  >
                    <label style={{ fontSize: 12 }}>
                      プラン
                      <select
                        value={newLimitPlanType}
                        onChange={(e) =>
                          setNewLimitPlanType(
                            e.target.value as 'limit250' | 'limit330',
                          )
                        }
                        style={{
                          marginLeft: 4,
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      >
                        <option value="limit250">リミット250</option>
                        <option value="limit330">リミット330</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12 }}>
                      入会日
                      <input
                        type="date"
                        value={newLimitStartedOn}
                        onChange={(e) => setNewLimitStartedOn(e.target.value)}
                        style={{
                          marginLeft: 4,
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                    <label style={{ fontSize: 12 }}>
                      退会日（任意）
                      <input
                        type="date"
                        value={newLimitEndedOn}
                        onChange={(e) => setNewLimitEndedOn(e.target.value)}
                        style={{
                          marginLeft: 4,
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                    <label style={{ fontSize: 12 }}>
                      備考
                      <input
                        type="text"
                        value={newLimitNote}
                        onChange={(e) => setNewLimitNote(e.target.value)}
                        placeholder="例）一時的な利用 など"
                        style={{
                          marginLeft: 4,
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                          width: 320,
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleAddLimitPlanHistory}
                      disabled={isSavingLimitPlan || !newLimitStartedOn}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 9999,
                        border: 'none',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor:
                          isSavingLimitPlan || !newLimitStartedOn
                            ? 'not-allowed'
                            : 'pointer',
                        background:
                          isSavingLimitPlan || !newLimitStartedOn
                            ? '#d1d5db'
                            : '#2563eb',
                        color: '#fff',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isSavingLimitPlan ? '追加中...' : '履歴を追加'}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* オプションサービス */}
            <section
              style={{
                ...sectionCardStyle,
                gridColumn: '1 / -1',
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: '#111827',
                }}
              >
                オプションサービス
              </h2>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <tbody>
                  <tr>
                    <th style={thStyle}>住所利用</th>
                    <td style={tdStyle}>
                          {getOptionStatusText(
      member.address_service,
      member.address_service_started_at,
      member.address_service_ended_at,
    )}
                      {member.address_service && hasFutureAddressEnd && (
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: 12,
                            color: '#92400e',
                          }}
                        >
                          （{formatDate(member.address_service_ended_at)}まで利用）
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          openAddressOptionModal(
                            member.address_service ? 'stop' : 'start',
                          )
                        }
                        style={{
                          marginLeft: 12,
                          padding: '4px 10px',
                          borderRadius: 9999,
                          border: '1px solid #d1d5db',
                          background: member.address_service ? '#fee2e2' : '#dcfce7',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {member.address_service
                          ? hasFutureAddressEnd
                            ? '停止予定を変更'
                            : '停止する'
                          : '開始する'}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>郵便転送</th>
                    <td style={tdStyle}>
                          {getOptionStatusText(
      member.mail_forwarding,
      member.mail_forwarding_started_at,
      member.mail_forwarding_ended_at,
    )}
                      {member.mail_forwarding && hasFutureMailForwardEnd && (
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: 12,
                            color: '#92400e',
                          }}
                        >
                          解約予約あり（{formatDate(member.mail_forwarding_ended_at)}まで）
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          openMailForwardingModal(
                            member.mail_forwarding ? 'stop' : 'start',
                          )
                        }
                        style={{
                          marginLeft: 12,
                          padding: '4px 10px',
                          borderRadius: 9999,
                          border: '1px solid #d1d5db',
                          background: member.mail_forwarding ? '#fee2e2' : '#dcfce7',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {member.mail_forwarding
                          ? hasFutureMailForwardEnd
                            ? '停止予定を変更'
                            : '停止する'
                          : '開始する'}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>住所利用開始日</th>
                    <td style={tdStyle}>
                      {formatDate(member.address_service_started_at)}
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>住所利用終了日</th>
                    <td style={tdStyle}>
                      {formatDate(member.address_service_ended_at)}
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>郵便転送開始日</th>
                    <td style={tdStyle}>
                      {formatDate(member.mail_forwarding_started_at)}
                    </td>
                  </tr>
                  <tr>
                    <th style={thStyle}>郵便転送終了日</th>
                    <td style={tdStyle}>
                      {formatDate(member.mail_forwarding_ended_at)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 住所利用履歴 */}
            <section
              style={{
                ...sectionCardStyle,
                gridColumn: '1 / -1',
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: '#111827',
                }}
              >
                住所利用履歴
              </h2>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr>
                    <th style={thStyle}>開始日</th>
                    <th style={thStyle}>終了日</th>
                    <th style={thStyle}>備考</th>
                    <th style={thStyle}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {member.address_option_histories &&
                  member.address_option_histories.length > 0 ? (
                    member.address_option_histories
                      .slice()
                      .sort((a, b) => {
                        const aStart = new Date(a.started_on).getTime();
                        const bStart = new Date(b.started_on).getTime();
                        return bStart - aStart; // 開始日の新しい順
                      })
                      .map((history) => {
                        const isEditing = editingAddressOptionId === history.id;

                        if (isEditing) {
                          return (
                            <tr key={history.id}>
                              <td style={tdStyle}>
                                <input
                                  type="date"
                                  value={editAddressStartedOn}
                                  onChange={(e) =>
                                    setEditAddressStartedOn(e.target.value)
                                  }
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <input
                                  type="date"
                                  value={editAddressEndedOn}
                                  onChange={(e) =>
                                    setEditAddressEndedOn(e.target.value)
                                  }
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <input
                                  type="text"
                                  value={editAddressNote}
                                  onChange={(e) =>
                                    setEditAddressNote(e.target.value)
                                  }
                                  style={{
                                    width: '100%',
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                  }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <button
                                  type="button"
                                  onClick={handleUpdateAddressOptionHistory}
                                  disabled={isUpdatingAddressOption}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: 'none',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    marginRight: 8,
                                    cursor: isUpdatingAddressOption
                                      ? 'not-allowed'
                                      : 'pointer',
                                    background: isUpdatingAddressOption
                                      ? '#d1d5db'
                                      : '#16a34a',
                                    color: '#fff',
                                  }}
                                >
                                  {isUpdatingAddressOption ? '保存中...' : '保存'}
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditAddressOptionHistory}
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: 9999,
                                    border: '1px solid #d1d5db',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    background: '#fff',
                                    cursor: 'pointer',
                                  }}
                                >
                                  キャンセル
                                </button>
                              </td>
                            </tr>
                          );
                        }

                        const isActiveAddressOption = !history.ended_on;
                        const isDeleting = deletingAddressOptionId === history.id;
                        const isDeleteDisabled = isDeleting || isActiveAddressOption;

                        return (
                          <tr key={history.id}>
                            <td style={tdStyle}>
                              {formatYearMonthJa(history.started_on)}
                            </td>
                            <td style={tdStyle}>
                              {history.ended_on
                                ? formatYearMonthJa(history.ended_on)
                                : '-'}
                            </td>
                            <td style={tdStyle}>{history.note ?? '-'}</td>
                            <td style={tdStyle}>
                              <button
                                type="button"
                                onClick={() => beginEditAddressOptionHistory(history)}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: 9999,
                                  border: '1px solid #d1d5db',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  marginRight: 8,
                                  background: '#fff',
                                  cursor: 'pointer',
                                }}
                              >
                                編集
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteAddressOptionHistory(history.id)
                                }
                                disabled={isDeleteDisabled}
                                title={
                                  isActiveAddressOption
                                    ? '現在の住所利用中の履歴は削除できません'
                                    : undefined
                                }
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: 9999,
                                  border: 'none',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  cursor: isDeleteDisabled
                                    ? 'not-allowed'
                                    : 'pointer',
                                  background: isDeleteDisabled ? '#d1d5db' : '#dc2626',
                                  color: '#fff',
                                }}
                              >
                                {isDeleting ? '削除中...' : isActiveAddressOption ? '削除不可' : '削除'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  ) : (
                    <tr>
                      <td style={tdStyle} colSpan={4}>
                        住所利用の履歴はありません。
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* 住所利用履歴追加フォーム */}
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 12,
                  borderTop: '1px solid #e5e7eb',
                  display: 'grid',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                >
                  住所利用履歴を追加
                </div>
                {addressOptionError && (
                  <div style={{ fontSize: 12, color: '#b91c1c' }}>
                    {addressOptionError}
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <label style={{ fontSize: 12 }}>
                    開始日
                    <input
                      type="date"
                      value={newAddressStartedOn}
                      onChange={(e) => setNewAddressStartedOn(e.target.value)}
                      style={{
                        marginLeft: 4,
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: '1px solid #d1d5db',
                        fontSize: 12,
                      }}
                    />
                  </label>
                  <label style={{ fontSize: 12 }}>
                    終了日（任意）
                    <input
                      type="date"
                      value={newAddressEndedOn}
                      onChange={(e) => setNewAddressEndedOn(e.target.value)}
                      style={{
                        marginLeft: 4,
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: '1px solid #d1d5db',
                        fontSize: 12,
                      }}
                    />
                  </label>
                  <label style={{ fontSize: 12 }}>
                    備考
                    <input
                      type="text"
                      value={newAddressNote}
                      onChange={(e) => setNewAddressNote(e.target.value)}
                      placeholder="例）一時的な利用 など"
                      style={{
                        marginLeft: 4,
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: '1px solid #d1d5db',
                        fontSize: 12,
                        width: 320,
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleAddAddressOptionHistory}
                    disabled={isSavingAddressOption || !newAddressStartedOn}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 9999,
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor:
                        isSavingAddressOption || !newAddressStartedOn
                          ? 'not-allowed'
                          : 'pointer',
                      background:
                        isSavingAddressOption || !newAddressStartedOn
                          ? '#d1d5db'
                          : '#2563eb',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isSavingAddressOption ? '追加中...' : '履歴を追加'}
                  </button>
                </div>
              </div>
            </section>

            {/* 来店・登録情報 */}
            <section style={sectionCardStyle}>
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: '#111827',
                }}
              >
                来店・登録情報
              </h2>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <tbody>
                  <tr>
                    <th style={thStyle}>初回来店日</th>
                    <td style={tdStyle}>{formatDateTime(member.first_visit_date)}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>会員登録日</th>
                    <td style={tdStyle}>{formatDateTime(member.registered_at)}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>退会日時</th>
                    <td style={tdStyle}>{formatDateTime(member.left_at)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* システム連携 */}
            <section style={sectionCardStyle}>
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: '#111827',
                }}
              >
                システム連携
              </h2>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <tbody>
                  <tr>
                    <th style={thStyle}>AkerunユーザーID</th>
                    <td style={tdStyle}>{member.akerun_user_id ?? '-'}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>StripeカスタマーID</th>
                    <td style={tdStyle}>{member.stripe_customer_id ?? '-'}</td>
                  </tr>
                  <tr>
                    <th style={thStyle}>Stripe支払い方法ID</th>
                    <td style={tdStyle}>{member.stripe_payment_method_id ?? '-'}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>

          {memberEditError && (
            <div
              style={{
                marginTop: 16,
                fontSize: 12,
                color: '#b91c1c',
              }}
            >
              {memberEditError}
            </div>
          )}
          {/* 住所利用開始/停止モーダル */}
         {isAddressModalOpen && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 400,
                  background: '#fff',
                  borderRadius: 8,
                  padding: 20,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                  fontSize: 14,
                }}
              >
                {/* 住所利用開始/停止モーダルの中身はそのまま維持 */}
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  住所利用を{addressModalMode === 'start' ? '開始' : '停止'}する
                </h3>

                {addressModalError && (
                  <div style={{ marginBottom: 8, fontSize: 12, color: '#b91c1c' }}>
                    {addressModalError}
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  {addressModalMode === 'start' ? (
                    <label style={{ fontSize: 12 }}>
                      開始日（必須）
                      <input
                        type="date"
                        value={addressModalStartedOn}
                        onChange={(e) => setAddressModalStartedOn(e.target.value)}
                        style={{
                          marginTop: 4,
                          width: '100%',
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                  ) : (
                    <label style={{ fontSize: 12 }}>
                      終了日（必須）
                      <input
                        type="date"
                        value={addressModalEndedOn}
                        onChange={(e) => setAddressModalEndedOn(e.target.value)}
                        style={{
                          marginTop: 4,
                          width: '100%',
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={closeAddressOptionModal}
                    disabled={isSavingAddressModal}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 9999,
                      border: '1px solid #d1d5db',
                      background: '#fff',
                      fontSize: 12,
                      cursor: isSavingAddressModal ? 'not-allowed' : 'pointer',
                    }}
                  >
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAddressOption}
                    disabled={isSavingAddressModal}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 9999,
                      border: 'none',
                      background: '#2563eb',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: isSavingAddressModal ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {isSavingAddressModal ? '保存中...' : '保存'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {isMailForwardingModalOpen && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 400,
                  background: '#fff',
                  borderRadius: 8,
                  padding: 20,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                  fontSize: 14,
                }}
              >
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  郵便転送を{mailForwardingModalMode === 'start' ? '開始' : '停止'}する
                </h3>

                {mailForwardingModalError && (
                  <div
                    style={{
                      marginBottom: 8,
                      fontSize: 12,
                      color: '#b91c1c',
                    }}
                  >
                    {mailForwardingModalError}
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  {mailForwardingModalMode === 'start' ? (
                    <label style={{ fontSize: 12 }}>
                      開始日（必須）
                      <input
                        type="date"
                        value={mailForwardingModalStartedOn}
                        onChange={(e) =>
                          setMailForwardingModalStartedOn(e.target.value)
                        }
                        style={{
                          marginTop: 4,
                          width: '100%',
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                  ) : (
                    <label style={{ fontSize: 12 }}>
                      終了日（必須）
                      <input
                        type="date"
                        value={mailForwardingModalEndedOn}
                        onChange={(e) =>
                          setMailForwardingModalEndedOn(e.target.value)
                        }
                        style={{
                          marginTop: 4,
                          width: '100%',
                          padding: '4px 8px',
                          borderRadius: 4,
                          border: '1px solid #d1d5db',
                          fontSize: 12,
                        }}
                      />
                    </label>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={closeMailForwardingModal}
                    disabled={isSavingMailForwardingModal}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 9999,
                      border: '1px solid #d1d5db',
                      background: '#fff',
                      fontSize: 12,
                      cursor: isSavingMailForwardingModal
                        ? 'not-allowed'
                        : 'pointer',
                    }}
                  >
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveMailForwardingOption}
                    disabled={isSavingMailForwardingModal}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 9999,
                      border: 'none',
                      background: '#2563eb',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: isSavingMailForwardingModal
                        ? 'not-allowed'
                        : 'pointer',
                    }}
                  >
                    {isSavingMailForwardingModal ? '保存中...' : '保存'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
const sectionCardStyle: React.CSSProperties = {
  borderRadius: 8,
  background: '#ffffff',
  padding: 16,
  border: '1px solid #e5e7eb',
  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
};

const thStyle: React.CSSProperties = {
  width: 120,
  padding: '6px 8px',
  borderBottom: '1px solid #e5e7eb',
  background: 'transparent',
  textAlign: 'left',
  fontWeight: 500,
  color: '#6b7280',
};

const tdStyle: React.CSSProperties = {
  padding: '6px 8px',
  borderBottom: '1px solid #f3f4f6',
};