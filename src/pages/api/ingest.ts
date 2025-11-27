import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).end();

    const { filePath, originalName, department, sensitivity, rolesAllowed } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // Check if user is admin
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return res.status(401).json({ error: 'Unauthorized' });

    const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

    if (!roleData || roleData.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const { data, error } = await supabase
        .from('documents')
        .insert({
            filename: originalName,
            department,
            sensitivity,
            roles_allowed: rolesAllowed,
            status: 'processing',
        })
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });

    // Call Embed Edge Function
    try {
        const embedUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/embed`;
        const embedRes = await fetch(embedUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
                document_id: data.id,
                file_path: filePath
            }),
        });

        if (!embedRes.ok) {
            console.error('Embed function failed:', await embedRes.text());
            // We don't fail the request, but we might want to update status to 'failed' or similar
            // For now, just log it.
        }
    } catch (err) {
        console.error('Failed to call embed function:', err);
    }

    res.status(200).json({ success: true, document: data });
}
