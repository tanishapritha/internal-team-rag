import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/router";
import Link from "next/link";
import { LogOut, LayoutDashboard, MessageSquare, Upload, FileText } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Layout({ children }: { children: React.ReactNode }) {
    const { user, role, loading } = useAuth();
    const router = useRouter();

    if (loading) return <div className="flex h-screen items-center justify-center bg-gray-900 text-white">Loading...</div>;

    // If on login page, just render children
    if (router.pathname === "/login") {
        return <main className="min-h-screen bg-gray-900 text-white">{children}</main>;
    }

    // If not logged in, middleware should handle redirect, but just in case
    if (!user) return null;

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    return (
        <div className="flex h-screen bg-gray-900 text-white font-sans">
            {/* Sidebar */}
            <aside className="w-64 border-r border-gray-800 bg-gray-950 p-4 flex flex-col">
                <div className="mb-8 flex items-center gap-2 px-2">
                    <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">Q</div>
                    <span className="text-xl font-bold text-white">Assistant</span>
                </div>

                <nav className="flex-1 space-y-1">
                    <Link href="/dashboard" className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${router.pathname === '/dashboard' ? 'bg-blue-600/10 text-blue-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                        <LayoutDashboard size={20} />
                        Dashboard
                    </Link>
                    <Link href="/chat" className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${router.pathname === '/chat' ? 'bg-blue-600/10 text-blue-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                        <MessageSquare size={20} />
                        Chat
                    </Link>

                    {role === 'admin' && (
                        <>
                            <div className="mt-6 mb-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</div>
                            <Link href="/upload" className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${router.pathname === '/upload' ? 'bg-blue-600/10 text-blue-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                                <Upload size={20} />
                                Upload
                            </Link>
                            <Link href="/documents" className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${router.pathname === '/documents' ? 'bg-blue-600/10 text-blue-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                                <FileText size={20} />
                                Documents
                            </Link>
                        </>
                    )}
                </nav>

                <div className="border-t border-gray-800 pt-4 mt-4">
                    <div className="px-3 mb-2">
                        <div className="text-sm font-medium text-white truncate">{user.email}</div>
                        <div className="text-xs text-gray-500 uppercase">{role}</div>
                    </div>
                    <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-red-400 hover:bg-red-900/10 transition-colors text-sm">
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-gray-900">
                {children}
            </main>
        </div>
    );
}
