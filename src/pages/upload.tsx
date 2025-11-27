import { useState } from 'react';
import Layout from '@/components/Layout';
import { supabase } from '@/lib/supabase';
import { Upload as UploadIcon, X, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function UploadPage() {
    const { session } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [department, setDepartment] = useState('Engineering');
    const [sensitivity, setSensitivity] = useState('internal');
    const [rolesAllowed, setRolesAllowed] = useState<string[]>(['admin', 'user']);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        setUploading(true);
        setStatus('idle');
        setMessage('');

        try {
            // 1. Upload to Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('raw_uploads')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // 2. Call Ingestion API
            const response = await fetch('/api/ingest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                },
                body: JSON.stringify({
                    filePath,
                    originalName: file.name,
                    department,
                    sensitivity,
                    rolesAllowed,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Ingestion failed');
            }

            setStatus('success');
            setMessage('File uploaded and ingestion started successfully.');
            setFile(null);
        } catch (error: any) {
            setStatus('error');
            setMessage(error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-8">Upload Document</h1>

                <div className="bg-gray-950 p-8 rounded-xl border border-gray-800">
                    <form onSubmit={handleUpload} className="space-y-6">

                        {/* File Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Document</label>
                            <div className="flex items-center justify-center w-full">
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-800 border-dashed rounded-lg cursor-pointer bg-gray-900 hover:bg-gray-800 transition-colors">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <UploadIcon className="w-8 h-8 mb-3 text-gray-400" />
                                        <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                        <p className="text-xs text-gray-500">PDF, TXT, MD (MAX. 10MB)</p>
                                    </div>
                                    <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.txt,.md" />
                                </label>
                            </div>
                            {file && (
                                <div className="mt-2 flex items-center gap-2 text-sm text-blue-400 bg-blue-900/20 p-2 rounded">
                                    <FileText size={16} />
                                    {file.name}
                                    <button type="button" onClick={() => setFile(null)} className="ml-auto text-gray-500 hover:text-white">
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Metadata */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Department</label>
                                <select
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-800 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
                                >
                                    <option value="Engineering">Engineering</option>
                                    <option value="Sales">Sales</option>
                                    <option value="HR">HR</option>
                                    <option value="Legal">Legal</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Sensitivity</label>
                                <select
                                    value={sensitivity}
                                    onChange={(e) => setSensitivity(e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-800 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
                                >
                                    <option value="public">Public</option>
                                    <option value="internal">Internal</option>
                                    <option value="confidential">Confidential</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Roles Allowed</label>
                            <div className="flex gap-4">
                                {['admin', 'user'].map((r) => (
                                    <label key={r} className="inline-flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={rolesAllowed.includes(r)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setRolesAllowed([...rolesAllowed, r]);
                                                } else {
                                                    setRolesAllowed(rolesAllowed.filter(x => x !== r));
                                                }
                                            }}
                                            className="w-4 h-4 text-blue-600 bg-gray-900 border-gray-800 rounded focus:ring-blue-500 focus:ring-2"
                                        />
                                        <span className="ml-2 text-sm text-gray-300 capitalize">{r}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 bg-green-900/20 p-4 rounded-lg border border-green-900">
                                <CheckCircle size={20} />
                                <span>{message}</span>
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 bg-red-900/20 p-4 rounded-lg border border-red-900">
                                <AlertCircle size={20} />
                                <span>{message}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={uploading || !file}
                            className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {uploading ? 'Uploading...' : 'Start Ingestion'}
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
