import { useState, useRef, useEffect } from 'react';
import Layout from '@/components/Layout';
import { supabase } from '@/lib/supabase';
import { Send, User, Bot, Loader2 } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    citations?: any[];
}

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
        fetchHistory();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchHistory = async () => {
        const { data } = await supabase
            .from('queries')
            .select('*')
            .order('created_at', { ascending: true });

        if (data) {
            const history: Message[] = [];
            data.forEach((q: any) => {
                history.push({ role: 'user', content: q.query_text });
                if (q.answer_text) {
                    history.push({ role: 'assistant', content: q.answer_text, citations: q.sources });
                }
            });
            setMessages(history);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userQuery = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
        setLoading(true);

        try {
            // 1. Retrieve chunks
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const retrieveUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/retrieve`;
            const retrieveRes = await fetch(retrieveUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ query: userQuery }),
            });

            if (!retrieveRes.ok) throw new Error('Retrieval failed');
            const chunks = await retrieveRes.json();

            // 2. Generate Answer
            const answerRes = await fetch('/api/answer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ query: userQuery, chunks }),
            });

            if (!answerRes.ok) throw new Error('Answer generation failed');
            const answerData = await answerRes.json();

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: answerData.answer,
                citations: chunks
            }]);

        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error processing your request.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto">
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {messages.length === 0 && (
                        <div className="flex h-full items-center justify-center text-gray-500">
                            <div className="text-center">
                                <Bot size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Ask me anything about the internal documents.</p>
                            </div>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-600' : 'bg-green-600'}`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-100'}`}>
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                                {msg.citations && msg.citations.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <p className="text-xs font-semibold text-gray-400 mb-2">Sources:</p>
                                        <div className="space-y-2">
                                            {msg.citations.slice(0, 3).map((cit: any, i: number) => (
                                                <div key={i} className="text-xs text-gray-500 bg-gray-900/50 p-2 rounded">
                                                    <div className="font-medium text-gray-400">{cit.document?.filename || 'Unknown Document'}</div>
                                                    <div className="truncate mt-1 opacity-70">{cit.content}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                                <Bot size={16} />
                            </div>
                            <div className="bg-gray-800 rounded-2xl px-4 py-3 text-gray-100 flex items-center">
                                <Loader2 size={16} className="animate-spin mr-2" />
                                Thinking...
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t border-gray-800 bg-gray-900">
                    <form onSubmit={handleSubmit} className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your question..."
                            className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl pl-4 pr-12 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
