export type Role = 'admin' | 'user';

export interface UserRole {
    user_id: string;
    role: Role;
}

export interface Document {
    id: string;
    created_at: string;
    filename: string;
    department: string;
    sensitivity: 'public' | 'internal' | 'confidential';
    roles_allowed: Role[];
    status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface IngestionError {
    id: string;
    created_at: string;
    document_id?: string;
    error_message: string;
}

export interface Query {
    id: string;
    created_at: string;
    user_id: string;
    query_text: string;
    answer_text: string | null;
    sources: any[]; // JSONB
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    citations?: string[];
}
