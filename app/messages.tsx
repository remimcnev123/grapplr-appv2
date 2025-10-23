import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { getMessages, sendMessage, subscribeToMessages, markMessagesAsRead } from '@/database/supabaseSocialService';
import { supabase } from '@/lib/supabase';

type Message = {
  id: string;
  text: string;
  sentByMe: boolean;
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
};

export default function MessagesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { userId, userName } = useLocalSearchParams<{ userId: string; userName: string }>();
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get current user ID
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setCurrentUserId(data.user.id);
      }
    });
  }, []);

  useEffect(() => {
    if (!userId || !currentUserId) return;

    // Load existing messages
    loadMessages();
    
    // Subscribe to new messages (real-time)
    const channel = subscribeToMessages(userId as string, (newMessage) => {
      setMessages(prev => {
        // Avoid duplicates
        if (prev.find(m => m.id === newMessage.id)) return prev;
        const updated = [...prev, {
          id: newMessage.id,
          text: newMessage.messageText,
          sentByMe: newMessage.senderId === currentUserId,
          timestamp: new Date(newMessage.createdAt),
          status: 'delivered' as const
        }];
        setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
        return updated;
      });
      // Mark as read if from other user
      if (newMessage.senderId !== currentUserId) {
        markMessagesAsRead(userId as string).catch(console.error);
      }
    });

    return () => {
      channel?.then(ch => ch?.unsubscribe());
    };
  }, [userId, currentUserId]);

  const loadMessages = async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const msgs = await getMessages(userId as string);
      setMessages(msgs.map(m => ({
        id: m.id,
        text: m.messageText,
        sentByMe: m.senderId === currentUserId,
        timestamp: new Date(m.createdAt),
        status: m.isRead ? 'read' : 'delivered' as const
      })));
      // Mark messages as read
      await markMessagesAsRead(userId as string);
      // Scroll to bottom
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: false }), 100);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !userId) return;
    
    const messageText = inputText.trim();
    setInputText('');
    
    try {
      // Send to Supabase (real-time sync)
      await sendMessage(userId as string, messageText);
      
      // Optimistically add to UI
      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        text: messageText,
        sentByMe: true,
        timestamp: new Date(),
        status: 'sent'
      };
      setMessages(prev => [...prev, optimisticMessage]);
      
      // Scroll to bottom
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
      
      // Reload to get real ID from Supabase
      setTimeout(() => loadMessages(), 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      // Show error to user
      setInputText(messageText); // Restore text on error
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerName, { color: colors.text }]}>{userName || 'User'}</Text>
            <Text style={[styles.headerStatus, { color: colors.success }]}>● Online</Text>
          </View>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="videocam" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView 
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message, index) => {
            const showDate = index === 0 || 
              formatDate(message.timestamp) !== formatDate(messages[index - 1].timestamp);
            
            return (
              <View key={message.id}>
                {showDate && (
                  <View style={styles.dateDivider}>
                    <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                      {formatDate(message.timestamp)}
                    </Text>
                  </View>
                )}
                
                <View style={[
                  styles.messageRow,
                  message.sentByMe && styles.messageRowRight
                ]}>
                  <View style={[
                    styles.messageBubble,
                    message.sentByMe 
                      ? { backgroundColor: colors.primary }
                      : { backgroundColor: colors.card }
                  ]}>
                    <Text style={[
                      styles.messageText,
                      { color: message.sentByMe ? '#fff' : colors.text }
                    ]}>
                      {message.text}
                    </Text>
                    <View style={styles.messageFooter}>
                      <Text style={[
                        styles.messageTime,
                        { color: message.sentByMe ? 'rgba(255,255,255,0.7)' : colors.textTertiary }
                      ]}>
                        {formatTime(message.timestamp)}
                      </Text>
                      {message.sentByMe && (
                        <Ionicons 
                          name={message.status === 'read' ? 'checkmark-done' : 'checkmark'} 
                          size={14} 
                          color="rgba(255,255,255,0.7)" 
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Input */}
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TouchableOpacity style={styles.attachButton}>
            <Ionicons name="add-circle" size={28} color={colors.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={[styles.input, { 
              backgroundColor: colors.inputBackground, 
              color: colors.text 
            }]}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity 
            style={[styles.sendButton, { backgroundColor: colors.primary }]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 }
  },
  backButton: {
    padding: 4
  },
  headerName: {
    fontSize: 18,
    fontWeight: '800'
  },
  headerStatus: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2
  },
  headerButton: {
    padding: 8
  },
  messagesContainer: {
    flex: 1
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8
  },
  dateDivider: {
    alignItems: 'center',
    marginVertical: 16
  },
  dateText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  messageRow: {
    marginBottom: 12,
    flexDirection: 'row'
  },
  messageRowRight: {
    justifyContent: 'flex-end'
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 18,
    padding: 12,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2
  },
  messageTime: {
    fontSize: 11,
    fontWeight: '600'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderTopWidth: 1
  },
  attachButton: {
    padding: 4,
    marginBottom: 4
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  }
});
