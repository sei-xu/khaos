import { useCallback, useEffect, useRef, useState } from 'react';
import {
  runTurn,
  extractText,
  type ChatMessage as AgentMessage,
} from '../lib/chat/agent';
import {
  loadHistory,
  saveHistory,
  clearHistory as clearHistoryRemote,
} from '../lib/chat/history';
import { useProcessingContext } from '../lib/processingContext';
import { useActiveEntity } from '../lib/activeEntityContext';
import { useChatActivity } from '../lib/chat/chatActivityContext';
import { getTimezone } from '../lib/timezone';
import { useDbChangeFeed } from './useDbChangeFeed';
import { TurnQueue } from '../lib/chat/turnQueue';
import { createSerialWriter } from '../lib/chat/serialWrites';
import {
  appendTemporalContext,
  classifyTurnPrefix,
  parseDbChangeItems,
  type DbChangeItem,
} from '../lib/chat/turnPrefix';

const BOOTSTRAP_INSTRUCTION =
  '[Session Bootstrap: This is the first turn of a new session — nobody has typed anything yet. Follow your OPENING TURN rules: a brief greeting is fine, but do not offer to help or ask an open-ended question — check current state for something worth surfacing before saying anything else, including anything recall_oversight_notes turns up.]';

// The conversation is now persisted server-side (table "chat_history", see
// ../lib/chat/history.ts) and shared across every browser instance and the
// Telegram bot — it's the same shared thread everywhere, not a per-page-load
// session. Only one agent runs per page now (see lib/chat/chatAgentContext),
// so this no longer arbitrates between concurrent panels; what's left is the
// remount case: AppShell unmounts on the /dev/vortex/* routes, and coming
// back would otherwise re-run the opening turn if the first one happened to
// leave the history empty (it failed, or produced no text).
let bootstrapClaimedThisLoad = false;

// UI-facing shape — this is what ChatPanel and the rest of the app render.
// Kept separate from AgentMessage, whose content is Anthropic's own
// text/tool_use/tool_result content-block union, not plain display text.
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
  // A [DB Change: ...] turn, rendered as an activity line (icon + human
  // phrase + entity chip) instead of a user bubble — see turnPrefix.ts.
  kind?: 'message' | 'activity';
  activityItems?: DbChangeItem[];
  // Sitting in the queue, not yet sent to the model — see turnQueue.ts.
  pending?: boolean;
}

interface QueuedChatTurn {
  content: string;
  silent?: boolean;
  pendingId?: string;
  onDone?: (history: AgentMessage[] | null) => void;
}

// Call this only from ChatAgentProvider (lib/chat/chatAgentContext) — the
// shared thread needs exactly one owner per page. Panels read it with
// useChatAgentContext().
export function useChatAgent() {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const { setAssistantProcessing } = useProcessingContext();
  const { activeEntity } = useActiveEntity();
  const { markAssistantUnseen } = useChatActivity();
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const [pendingUserTexts, setPendingUserTexts] = useState<
    { id: string; text: string }[]
  >([]);
  const queueRef = useRef(new TurnQueue<QueuedChatTurn>());
  const turnCounterRef = useRef(0);
  const writeHistoryRef = useRef(createSerialWriter());
  // Which confirmation buttons have already been clicked — shared across
  // every mounted ChatPanel (desktop rail, mobile sheet, /assistant route)
  // since they're all views over this one agent, and reset on clearHistory
  // as a belt-and-suspenders (a fresh conversation has no uids left to
  // collide with anyway).
  //
  // Message ids used to be positional (`${role}-${index}`), which broke on
  // two separate paths, not just clearHistory: runTurn (lib/chat/agent.ts)
  // calls trimHistory and returns that *same, shortened* array as the new
  // history, so once a conversation passes MAX_HISTORY_MESSAGES, every turn
  // shifts older messages out and the latest assistant message keeps
  // landing on the same index (e.g. "assistant-13") — clicking its confirm
  // button marks that index confirmed, and the next assistant reply at the
  // same index is born pre-disabled. msgCounterRef below gives every
  // AgentMessage a monotonic uid at the point it's created, so neither
  // trimming nor clearing can make two different messages collide on one
  // id.
  const msgCounterRef = useRef(0);
  const assignUids = useCallback(
    (msgs: AgentMessage[]): AgentMessage[] =>
      msgs.map((m) =>
        m.uid ? m : { ...m, uid: `m-${++msgCounterRef.current}` }
      ),
    []
  );
  const [confirmedMessageIds, setConfirmedMessageIds] = useState<Set<string>>(
    new Set()
  );
  const markConfirmed = useCallback((id: string) => {
    setConfirmedMessageIds((prev) => new Set(prev).add(id));
  }, []);

  // Shared by sendMessage and the session-opening bootstrap turn below —
  // both are "push a user-role message, run the agent loop, record the
  // result," differing only in what that message contains and whether a
  // real person is waiting on it.
  const runWithUserContent = useCallback(
    async (content: string, { silent }: { silent?: boolean } = {}) => {
      setIsSending(true);
      if (!silent) setAssistantProcessing(true);
      // If "Clear" is clicked while this turn is in flight, its result
      // belongs to a conversation that no longer exists: it must be neither
      // shown nor saved.
      const generation = queueRef.current.generation;
      const isStale = () => queueRef.current.generation !== generation;

      const newUserAgentMessage: AgentMessage = {
        role: 'user',
        content,
        uid: `m-${++msgCounterRef.current}`,
      };
      // messagesRef is updated by hand here, not only by the render below
      // it: the queue (turnQueue.ts) starts the next turn in the microtask
      // right after this one resolves, and that turn reads messagesRef to
      // build the history it sends. Leaving the ref to the next render
      // would make back-to-back queued turns depend on React having
      // flushed in between — which it does while awaiting the network, but
      // not when a turn fails before its first await: the next turn would
      // then send (and persist) a history missing the failed turn.
      const historyWithUser = [...messagesRef.current, newUserAgentMessage];
      messagesRef.current = historyWithUser;
      setMessages((prev) => [...prev, newUserAgentMessage]);

      try {
        const { updatedHistory: rawUpdatedHistory } =
          await runTurn(historyWithUser);
        if (isStale()) return null;
        // runTurn's assistant/tool_result messages are freshly pushed
        // there, with no uid yet — assignUids gives each of them one
        // without touching the ones historyWithUser already carried.
        const updatedHistory = assignUids(rawUpdatedHistory);
        messagesRef.current = updatedHistory;
        setMessages(updatedHistory);
        // Awaited so a turn isn't "finished" until it's persisted: this
        // keeps isSending true across the write — so the next queued turn
        // doesn't start while this one is still being saved — and
        // guarantees a remount's loadHistory() (AppShell unmounts on
        // /dev/vortex/*) sees the turn instead of the history as it stood
        // before it.
        await writeHistoryRef.current(() => saveHistory(updatedHistory));
        return updatedHistory;
      } catch (err) {
        console.error(err);
        if (isStale()) return null;
        // isError is UI-only — stripped at the wire/storage boundary by
        // toWireMessages (lib/chat/historyCore.ts) before it can reach the
        // Messages API or the shared "chat_history" row.
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `Something went wrong: ${(err as Error).message}`,
            isError: true,
            uid: `m-${++msgCounterRef.current}`,
          },
        ]);
        return null;
      } finally {
        setIsSending(false);
        if (!silent) setAssistantProcessing(false);
      }
    },
    [setAssistantProcessing, assignUids]
  );

  // Runs one queued turn: clears its "queued" bubble (if any) right as it
  // starts, then delegates to runWithUserContent same as before. Stable
  // across renders so queueRef.current.drain(...) can be called repeatedly
  // without re-draining.
  const runQueuedTurn = useCallback(
    async (item: QueuedChatTurn) => {
      if (item.pendingId) {
        const { pendingId } = item;
        setPendingUserTexts((prev) => prev.filter((p) => p.id !== pendingId));
      }
      const updatedHistory = await runWithUserContent(item.content, {
        silent: item.silent,
      });
      item.onDone?.(updatedHistory);
    },
    [runWithUserContent]
  );

  const enqueueTurn = useCallback(
    (item: QueuedChatTurn) => {
      queueRef.current.enqueue(item);
      void queueRef.current.drain(runQueuedTurn);
    },
    [runQueuedTurn]
  );

  // Previously this returned early — and silently dropped the message — if
  // a turn was already in flight (`if (isSending) return`). Now the turn is
  // always accepted: it enters the FIFO queue (turnQueue.ts) and shows up
  // immediately as a "queued" bubble (see pendingUserTexts below), and the
  // single queue executor above runs it once whatever's ahead of it
  // finishes — never two turns racing the same history/saveHistory.
  const sendMessage = useCallback(
    (inputText: string) => {
      const trimmed = inputText.trim();
      if (!trimmed) return;

      const activeCtx = activeEntity
        ? `[UI Context: user is currently looking at ${activeEntity.type} ${activeEntity.id}]\n`
        : '';
      const timeCtx = `[Temporal Context: current_time is ${new Date().toISOString()}, timezone is ${getTimezone()}]\n`;
      const pendingId = `pending-${++turnCounterRef.current}`;
      setPendingUserTexts((prev) => [
        ...prev,
        { id: pendingId, text: trimmed },
      ]);
      enqueueTurn({
        content: `${timeCtx}${activeCtx}${trimmed}`,
        pendingId,
      });
    },
    [activeEntity, enqueueTurn]
  );

  // Both silent turns below (the session-opening bootstrap and the DB-change
  // nudge) end the same way: a reply nobody was looking at only counts once
  // the assistant actually said something, so the unread marker is set off
  // the turn's last message rather than off the turn completing.
  const markUnseenIfAssistantSpoke = useCallback(
    (updatedHistory: AgentMessage[] | null) => {
      const last = updatedHistory?.[updatedHistory.length - 1];
      if (last?.role === 'assistant' && extractText(last.content)) {
        markAssistantUnseen();
      }
    },
    [markAssistantUnseen]
  );

  // Fetches the shared history once per mount, then — only if the fetched
  // history is genuinely empty, and only once per page load — runs the
  // opening bootstrap turn. bootstrapClaimedThisLoad guards that second
  // part, not the fetch itself.
  useEffect(() => {
    let cancelled = false;
    const generation = queueRef.current.generation;

    loadHistory().then((history) => {
      if (cancelled) return;
      // Cleared while the fetch was in flight: what it returned is gone.
      if (queueRef.current.generation !== generation) {
        setIsLoaded(true);
        return;
      }
      const withUids = assignUids(history);
      messagesRef.current = withUids;
      setMessages(withUids);
      setIsLoaded(true);

      if (history.length > 0) return;
      if (bootstrapClaimedThisLoad) return;
      bootstrapClaimedThisLoad = true;

      const timeCtx = `[Temporal Context: current_time is ${new Date().toISOString()}, timezone is ${getTimezone()}]\n`;
      enqueueTurn({
        content: `${timeCtx}${BOOTSTRAP_INSTRUCTION}`,
        silent: true,
        onDone: markUnseenIfAssistantSpoke,
      });
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reacts to database changes nobody routed through the chat tools — e.g.
  // marking a task done in TaskDetailModal. See useDbChangeFeed.ts /
  // changeWatcher.ts for the buffering/gating; this just runs a silent turn
  // with the batch summary once it clears the gate, same shape as the
  // bootstrap turn above. The hook no longer suppresses on a turn being in
  // flight: the nudge is queued like any other turn, and the assistant's
  // own writes are excluded by authored_by (insert_moment stamps it from
  // the x-khaos-author header) rather than by timing.
  useDbChangeFeed({
    enabled: isLoaded,
    onNudge: useCallback(
      (prefixedContent: string) => {
        // Goes through the same queue as sendMessage — previously this
        // nudge was suppressed outright while a turn was in flight
        // (useDbChangeFeed's own isTurnInFlight gate) and the batch was
        // simply lost; now it waits its turn instead.
        enqueueTurn({
          content: appendTemporalContext(
            prefixedContent,
            new Date(),
            getTimezone()
          ),
          silent: true,
          onDone: markUnseenIfAssistantSpoke,
        });
      },
      [enqueueTurn, markUnseenIfAssistantSpoke]
    ),
  });

  // Wipes the shared conversation everywhere — web instances and Telegram
  // alike — not just this tab's view of it. That covers what hasn't happened
  // yet too: queued turns are dropped, and the one in flight (if any) has its
  // result discarded (see isStale in runWithUserContent). Tools it already
  // called are not undone.
  const clearHistory = useCallback(() => {
    queueRef.current.clear();
    setPendingUserTexts([]);
    // By hand, same as in runWithUserContent: a turn sent before the next
    // render must not build on the wiped history.
    messagesRef.current = [];
    setMessages([]);
    setConfirmedMessageIds(new Set());
    void writeHistoryRef.current(clearHistoryRemote);
  }, []);

  const uiMessages: ChatMessage[] = messages
    .map((m, index) => ({ m, index }))
    .filter(({ m }) => m.role === 'user' || m.role === 'assistant')
    .map(({ m, index }) => {
      const role =
        m.role === 'assistant' ? ('model' as const) : ('user' as const);
      // extractText reads only text blocks — a user turn that's actually a
      // tool_result continuation, or an assistant turn that's purely a
      // tool_use with no accompanying text, both collapse to ''. Stripping
      // has to happen before the emptiness check below, not after — a
      // hidden turn like the bootstrap instruction is nothing *but* a
      // context prefix, so checking emptiness first would let it through
      // as a blank bubble instead of dropping it.
      let text = extractText(m.content);
      let kind: ChatMessage['kind'] = 'message';
      let activityItems: DbChangeItem[] | undefined;
      if (role === 'user') {
        // classifyTurnPrefix replaces four separate first-"]"-anchored
        // regexes that used to strip these prefixes — a [DB Change: ...]
        // batch with more than one moment broke that approach (see
        // turnPrefix.ts) because the regex stopped at the first "]", which
        // belongs to a moment's own "[user]" suffix, not the prefix's own
        // closing bracket.
        const classified = classifyTurnPrefix(text);
        text = classified.rest;
        if (classified.type === 'db-change') {
          kind = 'activity';
          activityItems = parseDbChangeItems(classified.dbChangeBody ?? '');
        }
      }
      return {
        id: m.uid ?? `${m.role}-${index}`,
        role,
        text,
        isError: m.isError,
        kind,
        activityItems,
      };
    })
    // An activity line renders even with no text (it has its own chips/
    // icon); every other message still needs real text to be worth a
    // bubble — a hidden turn that's nothing but a context prefix collapses
    // to '' and is dropped, same as before.
    .filter(
      ({ kind, activityItems, text }) =>
        (kind === 'activity' && activityItems && activityItems.length > 0) ||
        Boolean(text)
    );

  const pendingMessages: ChatMessage[] = pendingUserTexts.map(
    ({ id, text }) => ({
      id,
      role: 'user',
      text,
      pending: true,
    })
  );

  return {
    messages: [...uiMessages, ...pendingMessages],
    sendMessage,
    isSending,
    isLoaded,
    clearHistory,
    confirmedMessageIds,
    markConfirmed,
  };
}

// What the panels consume, via ChatAgentProvider. Derived from the hook so
// there's one source of truth for the shape.
export type ChatAgent = ReturnType<typeof useChatAgent>;
