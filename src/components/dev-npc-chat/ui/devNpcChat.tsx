"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { ChatPanel } from "../chat-panel"
import { relationColor } from "../helpers/badgeColor"
import { useDbSelects } from "../hooks/useDbSelects"
import { useHooksPoll } from "../hooks/useHooksPoll"
import { useNpcChatSession } from "../hooks/useNpcChatSession"
import { useNpcState } from "../hooks/useNpcState"
import { usePresets } from "../hooks/usePresets"
import { Inspector } from "../inspector"
import type { SourceMode } from "../types"

export const DevNpcChat = () => {
  const t = useTranslations("devNpcChat")
  const [mode, setMode] = useState<SourceMode>("presets")
  const [reloadToken, setReloadToken] = useState(0)
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null)

  const presets = usePresets()
  const db = useDbSelects(mode === "db")
  const hooks = useHooksPoll({ turnId: activeTurnId })

  const bumpReload = () => setReloadToken((n) => n + 1)

  const chat = useNpcChatSession({
    mode,
    presetId: presets.selectedId,
    dbSession:
      db.campaignId && db.playerId && db.npcId
        ? {
            campaignId: db.campaignId,
            playerId: db.playerId,
            npcId: db.npcId,
          }
        : null,
    onReloadState: bumpReload,
    onTurnId: setActiveTurnId,
    onClearHooks: hooks.clear,
  })

  const npcState = useNpcState({
    session: chat.session,
    reloadToken,
  })

  const pageError =
    chat.error ||
    npcState.error ||
    hooks.error ||
    (mode === "presets" ? presets.error : db.error)

  const busy = chat.sending || chat.resetting || presets.loading || db.loading

  if (mode === "presets" && presets.loading) {
    return (
      <div className="flex h-full items-center justify-center bg-background font-sans">
        <p className="m-0 text-sm text-muted">{t("loading")}</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background font-sans">
      <div className="shrink-0 border-b border-border px-4 py-4 md:px-6">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="m-0 font-sans text-[20px] font-bold uppercase text-foreground">
              {t("title")}
            </h1>
            <div className="flex overflow-hidden border border-border">
              <button
                type="button"
                onClick={() => setMode("presets")}
                className={`cursor-pointer border-none px-3 py-1.5 font-sans text-[13px] ${
                  mode === "presets"
                    ? "bg-accent text-background"
                    : "bg-panel text-foreground"
                }`}
              >
                {t("modePresets")}
              </button>
              <button
                type="button"
                onClick={() => setMode("db")}
                className={`cursor-pointer border-none px-3 py-1.5 font-sans text-[13px] ${
                  mode === "db"
                    ? "bg-accent text-background"
                    : "bg-panel text-foreground"
                }`}
              >
                {t("modeDb")}
              </button>
            </div>
          </div>

          {mode === "presets" && (
            <div className="flex flex-col gap-3">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {presets.presets.map((preset) => {
                  const active = preset.id === presets.selectedId
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => presets.setSelectedId(preset.id)}
                      disabled={busy}
                      className={`cursor-pointer border p-3 text-left disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? "border-accent bg-panel-alt"
                          : "border-border bg-panel hover:border-border-light"
                      }`}
                    >
                      <div className="mb-1 font-sans text-sm font-semibold text-foreground">
                        {preset.title}
                      </div>
                      <div className="mb-2 font-sans text-[12px] text-muted">
                        {preset.npcName} · {preset.npcRole}
                      </div>
                      <span
                        className={`inline-block border px-1.5 py-0.5 font-mono text-[11px] ${relationColor(null, preset.initialRelation)}`}
                      >
                        {t("relationStart", { score: preset.initialRelation })}
                      </span>
                    </button>
                  )
                })}
              </div>

              {presets.selected?.description && (
                <p className="m-0 text-[14px] leading-relaxed text-narration">
                  {presets.selected.description}
                </p>
              )}

              {presets.presets.length === 0 && !presets.error && (
                <p className="m-0 text-sm text-muted">{t("emptyPresets")}</p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void chat.reset()}
                  disabled={!presets.selectedId || busy}
                  className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {chat.resetting ? t("resetting") : t("resetScenario")}
                </button>
                <button
                  type="button"
                  onClick={chat.clearChat}
                  disabled={busy}
                  className="cursor-pointer border border-border-light bg-panel-alt px-4 py-2 font-sans text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("clearChat")}
                </button>
              </div>
            </div>
          )}

          {mode === "db" && (
            <div className="flex flex-col gap-3">
              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex flex-col gap-1 text-[13px] text-muted">
                  {t("campaign")}
                  <select
                    className="border border-border bg-panel px-3 py-2 text-sm text-foreground"
                    value={db.campaignId}
                    onChange={(e) => db.setCampaignId(e.target.value)}
                    disabled={busy || db.campaigns.length === 0}
                  >
                    {db.campaigns.length === 0 && (
                      <option value="">{t("pickCampaign")}</option>
                    )}
                    {db.campaigns.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[13px] text-muted">
                  {t("player")}
                  <select
                    className="border border-border bg-panel px-3 py-2 text-sm text-foreground"
                    value={db.playerId}
                    onChange={(e) => db.setPlayerId(e.target.value)}
                    disabled={busy || !db.campaignId || db.players.length === 0}
                  >
                    {db.players.length === 0 && (
                      <option value="">{t("pickPlayer")}</option>
                    )}
                    {db.players.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[13px] text-muted">
                  {t("npc")}
                  <select
                    className="border border-border bg-panel px-3 py-2 text-sm text-foreground"
                    value={db.npcId}
                    onChange={(e) => db.setNpcId(e.target.value)}
                    disabled={busy || !db.campaignId || db.npcs.length === 0}
                  >
                    {db.npcs.length === 0 && (
                      <option value="">{t("pickNpc")}</option>
                    )}
                    {db.npcs.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={chat.applyDbSession}
                  disabled={
                    busy || !db.campaignId || !db.playerId || !db.npcId
                  }
                  className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("applyDb")}
                </button>
                <button
                  type="button"
                  onClick={chat.clearChat}
                  disabled={busy}
                  className="cursor-pointer border border-border-light bg-panel-alt px-4 py-2 font-sans text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("clearChat")}
                </button>
              </div>
            </div>
          )}

          {pageError && (
            <p className="m-0 font-sans text-sm text-red-400">{pageError}</p>
          )}
        </div>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 md:px-6 lg:flex-row">
        <ChatPanel
          log={chat.log}
          pendingCheck={chat.pendingCheck}
          prompts={
            mode === "presets" ? presets.selected?.suggestedPrompts || [] : []
          }
          input={chat.input}
          setInput={chat.setInput}
          sending={chat.sending}
          canSend={Boolean(chat.session)}
          onSend={(text) => void chat.send(text)}
          onResolveCheck={(kind) => void chat.resolveCheck(kind)}
        />
        <Inspector
          state={npcState.state}
          stateLoading={npcState.loading}
          toolTurns={chat.toolTurns}
          hookTurns={hooks.turns}
        />
      </div>
    </div>
  )
}
