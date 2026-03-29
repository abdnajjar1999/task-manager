import Link from 'next/link';
import { ArrowRight, CheckCircle2, Zap, Users } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-24 overflow-hidden relative">
      
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="z-10 text-center max-w-4xl animate-slide-up">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
          Manage your team's tasks with <span className="text-gradient">Nexus</span>
        </h1>
        <p className="text-lg sm:text-2xl text-slate-400 mb-12 max-w-2xl mx-auto font-light">
          A premium, real-time collaborative task manager designed for high-performance teams.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20">
          <Link 
            href="/login" 
            className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-full transition-all flex items-center gap-2 overflow-hidden shadow-[0_0_40px_rgba(37,99,235,0.4)] hover:shadow-[0_0_60px_rgba(37,99,235,0.6)] hover:-translate-y-1"
          >
            <span className="relative z-10">Get Started Now</span>
            <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity z-0"></div>
          </Link>
          <Link 
            href="/register" 
            className="px-8 py-4 glass text-white font-medium rounded-full transition-all hover:bg-slate-800/80 hover:-translate-y-1"
          >
            Create an Account
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <FeatureCard 
            icon={<Zap className="w-8 h-8 text-yellow-400" />}
            title="Real-time Sync"
            desc="Experience instantaneous updates across all your devices using WebSockets."
          />
          <FeatureCard 
            icon={<CheckCircle2 className="w-8 h-8 text-green-400" />}
            title="Task Tracking"
            desc="Organize your tasks into Todo, In-progress, and Done stages effortlessly."
          />
          <FeatureCard 
            icon={<Users className="w-8 h-8 text-blue-400" />}
            title="Team Collaboration"
            desc="Connect with your team, assign tasks, and communicate via integrated comments."
          />
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="glass-card p-8 hover:-translate-y-2 transition-transform duration-300">
      <div className="w-14 h-14 bg-slate-800/50 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-white/5">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{desc}</p>
    </div>
  );
}
