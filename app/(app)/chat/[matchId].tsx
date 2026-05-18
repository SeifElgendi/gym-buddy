import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, IconButton, TextInput } from 'react-native-paper';
import { useAuthStore } from '@/store/authStore';
import {
  getMessages,
  sendTextMessage,
  sendWorkoutPlanMessage,
  subscribeToMessages,
} from '@/lib/api/chat';
import { getLatestWorkoutPlan } from '@/lib/api/workouts';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ChatMessage } from '@/lib/types/database';

export default function ChatScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async () => {
    if (!matchId) return;
    setLoading(true);
    try {
      const data = await getMessages(matchId);
      setMessages(data);
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!matchId) return;
    return subscribeToMessages(matchId, (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    });
  }, [matchId]);

  const handleSend = async () => {
    if (!user || !matchId || !text.trim()) return;
    setSending(true);
    const content = text.trim();
    setText('');
    try {
      await sendTextMessage(matchId, user.id, content);
    } finally {
      setSending(false);
    }
  };

  const handleSharePlan = async () => {
    if (!user || !matchId) return;
    setSending(true);
    try {
      const plan = await getLatestWorkoutPlan(user.id);
      if (!plan) return;
      await sendWorkoutPlanMessage(matchId, user.id, plan.plan, plan.id);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading chat..." />;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => (
          <MessageBubble message={item} isOwn={item.sender_id === user?.id} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Button mode="text" disabled>
              Say hello to your match!
            </Button>
          </View>
        }
      />

      <View style={styles.inputRow}>
        <IconButton icon="dumbbell" onPress={handleSharePlan} disabled={sending} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          style={styles.input}
          mode="outlined"
          dense
          onSubmitEditing={handleSend}
        />
        <IconButton icon="send" onPress={handleSend} disabled={sending || !text.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: 16, flexGrow: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.3)',
  },
  input: { flex: 1, marginHorizontal: 4 },
});
