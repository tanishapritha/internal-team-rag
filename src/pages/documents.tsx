import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { supabase } from '@/lib/supabase';
import { FileText, Trash2 } from 'lucide-react';

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        const { data, error } = await supabase
            .from('documents')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setDocuments(data);
        setLoading(false);
    };

    return (
        <Layout>
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-8">Documents</h1>

                <div className="bg-gray-950 rounded-xl border border-gray-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-400 uppercase bg-gray-900 border-b border-gray-800">
                                <tr>
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3">Department</th>
                                    <th className="px-6 py-3">Sensitivity</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center">Loading...</td>
                                    </tr>
                                ) : documents.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center">No documents found</td>
                                    </tr>
                                ) : (
                                    documents.map((doc) => (
                                        <tr key={doc.id} className="border-b border-gray-800 hover:bg-gray-900/50">
                                            <td className="px-6 py-4 font-medium text-white flex items-center gap-2">
                                                <FileText size={16} className="text-blue-400" />
                                                {doc.filename || 'Untitled'}
                                            </td>
                                            <td className="px-6 py-4">{doc.department}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${doc.sensitivity === 'confidential' ? 'bg-red-900/20 text-red-400' :
                                                        doc.sensitivity === 'internal' ? 'bg-yellow-900/20 text-yellow-400' :
                                                            'bg-green-900/20 text-green-400'
                                                    }`}>
                                                    {doc.sensitivity}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{doc.status || 'Completed'}</td>
                                            <td className="px-6 py-4">{new Date(doc.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
