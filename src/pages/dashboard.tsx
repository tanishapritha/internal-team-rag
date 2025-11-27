import Layout from "@/components/Layout";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
    const { user, role } = useAuth();

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-8">Dashboard</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-950 p-6 rounded-xl border border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-300 mb-4">User Profile</h2>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Email</span>
                                <span className="text-white">{user?.email}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Role</span>
                                <span className="text-blue-400 font-mono uppercase text-sm bg-blue-900/20 px-2 py-0.5 rounded">{role || 'Loading...'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">User ID</span>
                                <span className="text-gray-600 text-xs font-mono">{user?.id}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-950 p-6 rounded-xl border border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-300 mb-4">Quick Stats</h2>
                        {/* Placeholder stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-900 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-white">--</div>
                                <div className="text-xs text-gray-500">Queries Today</div>
                            </div>
                            <div className="bg-gray-900 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-white">--</div>
                                <div className="text-xs text-gray-500">Documents</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
