'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { pantherRequest, restoredMessages, type RecordedConversation } from '@/lib/panther/recording-client';
import { getPageAttribution } from '@/lib/ballpark';
import type { UiPantherMessage } from './PantherMessageList';

export function usePantherRecording(isOpen: boolean) {
  const [messages, setMessages] = useState<UiPantherMessage[]>([]);
  const [restoring, setRestoring] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [unfinished, setUnfinished] = useState<{ id: string; text: string } | null>(null);
  const conversationRef = useRef<RecordedConversation | null>(null);
  const loadedRef = useRef(false);
  const restore = useCallback((conversation: RecordedConversation | null) => {
    conversationRef.current = conversation;
    setMessages(conversation ? restoredMessages(conversation) : []);
    setEnded(Boolean(conversation?.endedAt || conversation?.status === 'blocked' || conversation?.status === 'ended'));
    const pending = conversation?.messages.find(message => message.role === 'user' &&
      !conversation.messages.some(reply => reply.role === 'assistant' && reply.turnId === message.turnId));
    setUnfinished(pending ? { id: pending.turnId, text: pending.text } : null);
  }, []);
  const refresh = useCallback(async () => {
    const data = await pantherRequest<{ conversation: RecordedConversation | null }>('session');
    restore(data.conversation);
    return data.conversation;
  }, [restore]);
  useEffect(() => {
    if (!isOpen || loadedRef.current) return;
    let active = true;
    setRestoring(true);
    refresh().then(() => { loadedRef.current = true; }).catch(error => {
      if (active) setChatError(error instanceof Error ? error.message : 'Unable to restore chat.');
    }).finally(() => { if (active) setRestoring(false); });
    return () => { active = false; };
  }, [isOpen, refresh]);
  const ensureSession = async () => {
    if (conversationRef.current) return;
    const data = await pantherRequest<{ conversation: RecordedConversation }>('session', {
      entryPage: window.location.pathname, attribution: getPageAttribution(),
    });
    conversationRef.current = data.conversation;
  };
  const newChat = async () => {
    setRestoring(true);
    setChatError(null);
    try {
      const data = await pantherRequest<{ conversation: RecordedConversation }>('session', {
        newChat: true, entryPage: window.location.pathname, attribution: getPageAttribution(),
      });
      restore(data.conversation);
      return true;
    } catch (error) {
      setChatError(error instanceof Error ? error.message : 'Unable to start a new chat.');
      return false;
    } finally { setRestoring(false); }
  };
  const endChat = async () => {
    try {
      await ensureSession();
      await pantherRequest('end', {});
      setEnded(true);
      setChatError(null);
    } catch (error) { setChatError(error instanceof Error ? error.message : 'Unable to end chat.'); }
  };
  return { messages, setMessages, restoring, chatError, setChatError, ended, unfinished,
    setUnfinished, ensureSession, refresh, newChat, endChat };
}
