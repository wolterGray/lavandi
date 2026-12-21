import { useMemo, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { getAdminSectionKey } from "../../admin/adminNav";
import { getSectionMeta } from "../../admin/adminSectionMeta";
import { buildTeamLocalePayload } from "../../admin/localeSync";
import { CMS_AUTHOR_LANG, EMPTY_TEAM_LOCALE, getAdminLocaleFallback } from "../../admin/siteContent";
import {
  cloneAtIndex,
  filterAdminList,
  LangTabs,
  useAdminConfirm,
  useAdminDraft,
  useAdminPersist,
  useRegisterAdminDirty,
} from "../../admin/adminHelpers";
import { adminRu } from "../../admin/adminStrings";
import AdminImageField from "../../admin/AdminImageField";
import {
  AdminButton,
  AdminDraftRecoveryBanner,
  AdminEmptyState,
  AdminField,
  AdminListSearch,
  AdminPageHeader,
  AdminPanel,
  AdminSaveBar,
  AdminSearchEmpty,
  adminInputClass,
} from "../../admin/adminUi";
import { useContent } from "../../context/ContentProvider";

const ROLES = [
  { value: "topMaster", label: "Top Master" },
  { value: "master", label: "Master" },
];

export default function AdminTeamPage() {
  const { team, overrides, getLocaleSection } = useContent();
  const { contentSaving, saveError, runSave, savePatch } = useAdminPersist();
  const [activeLang, setActiveLang] = useState(CMS_AUTHOR_LANG);
  const [translating, setTranslating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const ruLocaleSource = useMemo(
    () =>
      getLocaleSection(CMS_AUTHOR_LANG, "team", getAdminLocaleFallback(CMS_AUTHOR_LANG, "team")) ??
      EMPTY_TEAM_LOCALE,
    [getLocaleSection, overrides.locales]
  );

  const previewLocale = useMemo(
    () =>
      getLocaleSection(activeLang, "team", getAdminLocaleFallback(activeLang, "team")) ?? EMPTY_TEAM_LOCALE,
    [activeLang, getLocaleSection, overrides.locales]
  );

  const {
    draft: teamDraft,
    setDraft: setTeamDraft,
    dirty: teamDirty,
    commit: commitTeam,
    reset: resetTeam,
    recoveryOffer: teamRecovery,
    acceptRecovery: acceptTeamRecovery,
    dismissRecovery: dismissTeamRecovery,
  } = useAdminDraft(team);
  const {
    draft: localeDraft,
    setDraft: setLocaleDraft,
    dirty: localeDirty,
    commit: commitLocale,
    reset: resetLocale,
    recoveryOffer: localeRecovery,
    acceptRecovery: acceptLocaleRecovery,
    dismissRecovery: dismissLocaleRecovery,
  } = useAdminDraft(ruLocaleSource);
  const requestConfirm = useAdminConfirm();
  useRegisterAdminDirty(teamDirty || localeDirty);

  const updateMember = (index, patch) => {
    const current = teamDraft[index];
    if (!current) return;
    const nextId = typeof patch.id === "string" ? patch.id.trim() : current.id;
    if (nextId && nextId !== current.id && teamDraft.some((item, i) => i !== index && item.id === nextId)) return;
    if (nextId && nextId !== current.id) {
      setLocaleDraft((localePrev) => {
        const members = { ...localePrev.members };
        if (members[current.id] && !members[nextId]) members[nextId] = members[current.id];
        delete members[current.id];
        return { ...localePrev, members };
      });
    }
    setTeamDraft((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch, ...(nextId ? { id: nextId } : {}) } : item)));
  };

  const updateMemberLocale = (memberId, patch) => {
    setLocaleDraft((prev) => ({
      ...prev,
      members: {
        ...prev.members,
        [memberId]: { ...prev.members?.[memberId], ...patch },
      },
    }));
  };

  const addMember = () => {
    const id = `member-${Date.now()}`;
    setTeamDraft((prev) => [{ id, name: "Новый сотрудник", img: "/team/1.png", role: "master" }, ...prev]);
    setLocaleDraft((prev) => ({
      ...prev,
      members: {
        ...prev.members,
        [id]: { bio: "", specialties: [] },
      },
    }));
  };

  const removeMember = async (index) => {
    const member = teamDraft[index];
    const ok = await requestConfirm({
      title: adminRu.common.confirmDeleteTitle,
      message: member?.name ? `Удалить сотрудника «${member.name}»?` : adminRu.common.confirmDeleteMessage,
      variant: "danger",
      confirmLabel: adminRu.common.delete,
    });
    if (!ok) return;
    const id = member?.id;
    const nextTeam = teamDraft.filter((_, i) => i !== index);
    const nextMembers = { ...localeDraft.members };
    if (id) delete nextMembers[id];
    const nextLocale = { ...localeDraft, members: nextMembers };

    const saved = await runSave(() => savePatch({ team: nextTeam }, "team"));
    if (saved) {
      commitTeam(nextTeam);
      commitLocale(nextLocale);
    }
  };

  const handleSave = async () => {
    setTranslating(true);
    const teamLocale = buildTeamLocalePayload(localeDraft, teamDraft);
    const ok = await runSave(async () =>
      savePatch({
        team: teamDraft,
        locales: { [CMS_AUTHOR_LANG]: { team: teamLocale } },
      }, "team")
    );
    setTranslating(false);
    if (ok) {
      resetTeam();
      resetLocale();
    }
  };

  const isAuthoring = activeLang === CMS_AUTHOR_LANG;
  const displayLocale = (isAuthoring ? localeDraft : previewLocale) ?? EMPTY_TEAM_LOCALE;
  const filteredTeam = filterAdminList(teamDraft, searchQuery, (member) => {
    const localeMember = displayLocale.members?.[member.id] ?? {};
    return `${member.name} ${member.id} ${localeMember.bio ?? ""}`;
  });
  const sectionSavedAt = getSectionMeta(overrides, getAdminSectionKey("/admin/team"));
  const recoveryOffer = teamRecovery ?? localeRecovery;

  const cloneMember = (index) => {
    const sourceMember = teamDraft[index];
    if (!sourceMember) return;
    const id = `member-${Date.now()}`;
    setTeamDraft((prev) => {
      const next = cloneAtIndex(prev, index, (member) => ({ ...member, id, name: `${member.name} (копия)` }));
      return next;
    });
    const localeMember = localeDraft.members?.[sourceMember.id] ?? { bio: "", specialties: [] };
    setLocaleDraft((prev) => ({
      ...prev,
      members: { ...prev.members, [id]: structuredClone(localeMember) },
    }));
  };

  return (
    <>
      {recoveryOffer ? (
        <AdminDraftRecoveryBanner
          savedAt={recoveryOffer.savedAt}
          onRestore={() => {
            if (teamRecovery) acceptTeamRecovery();
            if (localeRecovery) acceptLocaleRecovery();
          }}
          onDismiss={() => {
            if (teamRecovery) dismissTeamRecovery();
            if (localeRecovery) dismissLocaleRecovery();
          }}
        />
      ) : null}

      <AdminPageHeader
        title={adminRu.nav.team}
        description="Редактируйте польскую версию команды. Изменения сохраняются в CMS и сразу используются на сайте."
        sectionSavedAt={sectionSavedAt}
        actions={<AdminButton onClick={addMember}><Plus className="mr-1 h-3.5 w-3.5" /> {adminRu.common.person}</AdminButton>}
      />

      <AdminPanel className="mb-4 grid gap-4">
        <AdminField label={adminRu.common.sectionLabel}><input value={displayLocale.label ?? ""} readOnly={!isAuthoring} onChange={(e) => isAuthoring && setLocaleDraft((p) => ({ ...p, label: e.target.value }))} className={adminInputClass(!isAuthoring ? "cursor-default opacity-80" : "")} /></AdminField>
        <AdminField label={adminRu.common.title}><input value={displayLocale.title ?? ""} readOnly={!isAuthoring} onChange={(e) => isAuthoring && setLocaleDraft((p) => ({ ...p, title: e.target.value }))} className={adminInputClass(!isAuthoring ? "cursor-default opacity-80" : "")} /></AdminField>
        <AdminField label={adminRu.common.description}><textarea value={displayLocale.description ?? ""} readOnly={!isAuthoring} onChange={(e) => isAuthoring && setLocaleDraft((p) => ({ ...p, description: e.target.value }))} rows={2} className={adminInputClass(`resize-y ${!isAuthoring ? "cursor-default opacity-80" : ""}`)} /></AdminField>
      </AdminPanel>

      <p className="mb-3 text-sm text-stone">
        {isAuthoring ? adminRu.cosmetics.authoringHint : adminRu.cosmetics.previewHint}
      </p>
      <LangTabs activeLang={activeLang} onChange={setActiveLang} />
      <AdminListSearch value={searchQuery} onChange={setSearchQuery} />

      {teamDraft.length === 0 ? (
        <AdminEmptyState />
      ) : filteredTeam.length === 0 ? (
        <AdminSearchEmpty />
      ) : (
      <div className="space-y-4">
        {filteredTeam.map((member) => {
          const index = teamDraft.findIndex((entry) => entry.id === member.id);
          const localeMember = displayLocale.members?.[member.id] ?? { bio: "", specialties: [] };
          return (
            <AdminPanel key={`${member.id}-${index}`}>
              <div className="mb-4 flex justify-end gap-1">
                {isAuthoring ? (
                  <AdminButton variant="ghost" onClick={() => cloneMember(index)} aria-label={adminRu.common.clone}>
                    <Copy className="h-4 w-4" />
                  </AdminButton>
                ) : null}
                <AdminButton variant="danger" onClick={() => removeMember(index)}><Trash2 className="h-4 w-4" /></AdminButton>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="ID"><input value={member.id} onChange={(e) => updateMember(index, { id: e.target.value })} className={adminInputClass()} /></AdminField>
                <AdminField label="Имя"><input value={member.name} onChange={(e) => updateMember(index, { name: e.target.value })} className={adminInputClass()} /></AdminField>
                <div className="sm:col-span-2">
                  <AdminImageField
                    folder="team"
                    label={adminRu.common.imageUrl}
                    value={member.img}
                    onChange={(img) => updateMember(index, { img })}
                  />
                </div>
                <AdminField label={adminRu.common.role}>
                  <select value={member.role} onChange={(e) => updateMember(index, { role: e.target.value })} className={adminInputClass()}>
                    {ROLES.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                  </select>
                </AdminField>
                <div className="sm:col-span-2">
                  <AdminField label={adminRu.common.bio} hint={`${adminRu.common.language}: ${activeLang.toUpperCase()}`}>
                    <textarea value={localeMember.bio ?? ""} readOnly={!isAuthoring} onChange={(e) => isAuthoring && updateMemberLocale(member.id, { bio: e.target.value })} rows={4} className={adminInputClass(`resize-y ${!isAuthoring ? "cursor-default opacity-80" : ""}`)} />
                  </AdminField>
                </div>
                <div className="sm:col-span-2">
                  <AdminField label={adminRu.common.specialties}>
                    <input
                      value={(localeMember.specialties ?? []).join(", ")}
                      readOnly={!isAuthoring}
                      onChange={(e) =>
                        isAuthoring &&
                        updateMemberLocale(member.id, {
                          specialties: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className={adminInputClass(!isAuthoring ? "cursor-default opacity-80" : "")}
                    />
                  </AdminField>
                </div>
              </div>
            </AdminPanel>
          );
        })}
      </div>
      )}

      {saveError && <p className="mt-4 text-sm text-red-300">{saveError}</p>}
      <AdminSaveBar dirty={teamDirty || localeDirty} saving={contentSaving || translating} onSave={handleSave} onDiscard={() => { resetTeam(); resetLocale(); }} />
    </>
  );
}
