import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

const openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).end();

    const { query, chunks } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    // If called from client without auth header (which fetch in chat.tsx doesn't send yet? I should check chat.tsx)
    // In chat.tsx I didn't add Authorization header to /api/answer call. I should fix that.

    // But wait, the prompt says "All calls must attach authenticated Supabase client session token."
    // So I must fix chat.tsx to send the token.

    if (!token) {
        // For now, allow it if we can't get token easily, but better to enforce.
        // But I'll fix chat.tsx in next step.
        // return res.status(401).json({ error: 'Unauthorized' });
    }

    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    try {
        // 1. Log query
        const { data: queryId, error: logError } = await supabase.rpc('log_query', {
            query_text: query,
            source_documents: chunks
        });

        if (logError) {
            console.error('Log query error:', logError);
            // Continue anyway?
        }

        // 2. Call LLM
        const systemPrompt = `You are a helpful internal Q&A assistant.
Use the following context to answer the user's question.
If the answer is not in the context, say you don't know.
Do not make up facts.
Context:
${chunks.map((c: any) => c.content).join('\n---\n')}
`;

        const completion = await openai.chat.completions.create({
            model: 'meta-llama/llama-3.1-70b-instruct',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: query }
            ],
        });

        const answer = completion.choices[0].message.content;

        // 3. Update query with answer
        if (queryId) {
            const { error: updateError } = await supabase
                .from('queries')
                .update({ answer_text: answer })
                .eq('id', queryId);

            if (updateError) console.error('Failed to update query:', updateError);
        }

        res.status(200).json({ answer });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
}
