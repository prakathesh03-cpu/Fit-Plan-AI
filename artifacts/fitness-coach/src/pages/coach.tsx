import { useState, useEffect, useRef } from "react";
import { useListOpenaiConversations, useCreateOpenaiConversation, useGetOpenaiConversation } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dumbbell, Send, User, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function Coach() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: isLoadingConvos } = useListOpenaiConversations();
  const { mutate: createConversation, isPending: isCreating } = useCreateOpenaiConversation();
  const { data: conversationDetail } = useGetOpenaiConversation(activeConversationId!, {
    query: { enabled: !!activeConversationId }
  });

  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    } else if (conversations && conversations.length === 0 && !isCreating) {
      createConversation({ data: { title: "Coach Chat" } }, {
        onSuccess: (data) => setActiveConversationId(data.id)
      });
    }
  }, [conversations, activeConversationId, createConversation, isCreating]);

  useEffect(() => {
    if (conversationDetail) {
      setMessages(conversationDetail.messages.map(m => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content
      })));
    }
  }, [conversationDetail]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isStreaming || !activeConversationId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsStreaming(true);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMessageId, role: "assistant", content: "" }]);

    try {
      const response = await fetch(`/api/openai/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMessage.content })
      });

      if (!response.ok) throw new Error("Failed to send message");
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(line => line.trim() !== '');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));
              if (data.done) {
                break;
              }
              if (data.content) {
                setMessages(prev => prev.map(m => 
                  m.id === assistantMessageId 
                    ? { ...m, content: m.content + data.content }
                    : m
                ));
              }
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(m => 
        m.id === assistantMessageId 
          ? { ...m, content: "Sorry, I had trouble processing that request." }
          : m
      ));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
    // Slight delay to allow input value state to update before sending if we wanted to auto-send,
    // but just populating the input is safer.
  };

  return (
    <div className="h-[calc(100dvh-64px)] md:h-screen flex flex-col bg-muted/20">
      <div className="bg-background border-b p-4 shadow-sm z-10 flex-shrink-0">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">AI Coach</h1>
            <p className="text-xs text-muted-foreground">Always ready to adapt your plan</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="max-w-4xl mx-auto space-y-6 pb-4">
          {isLoadingConvos && messages.length === 0 && (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          )}

          {messages.length === 0 && !isLoadingConvos && (
            <div className="text-center py-12 space-y-6">
              <div className="bg-background border rounded-2xl p-6 max-w-md mx-auto shadow-sm">
                <h3 className="font-semibold mb-2 text-lg">Hey, I'm your coach.</h3>
                <p className="text-muted-foreground mb-6">
                  I monitor your check-ins and build your plans. Ask me anything about your current routine or nutrition.
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button variant="outline" size="sm" onClick={() => handleQuickPrompt("I'm exhausted today, adapt my plan.")} className="rounded-full">
                    "I'm exhausted today"
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleQuickPrompt("What's a good high-protein snack?")} className="rounded-full">
                    "High-protein snack?"
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleQuickPrompt("My knees hurt doing squats.")} className="rounded-full">
                    "Squats hurt my knees"
                  </Button>
                </div>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className={`flex gap-3 max-w-[85%] ${message.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${message.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                {message.role === 'user' ? <User className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
              </div>
              <Card className={`p-3 md:p-4 border-none shadow-sm ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                <div className={`prose prose-sm max-w-none ${message.role === 'user' ? 'text-primary-foreground' : 'dark:prose-invert prose-orange'}`}>
                  {message.role === 'user' ? (
                    <p className="m-0">{message.content}</p>
                  ) : (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content || "..."}
                    </ReactMarkdown>
                  )}
                </div>
              </Card>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="bg-background border-t p-4 flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input 
              value={inputValue} 
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Message your coach..." 
              className="h-12 rounded-full px-6 bg-muted/50 border-transparent focus-visible:bg-background"
              disabled={isStreaming || !activeConversationId}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-12 w-12 rounded-full shrink-0" 
              disabled={!inputValue.trim() || isStreaming || !activeConversationId}
            >
              {isStreaming ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
