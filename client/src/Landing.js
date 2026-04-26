import React from "react";
import { motion } from "framer-motion";
import { Code2, Globe2, Zap, Users, Shield, Terminal } from "lucide-react";

const MarqueeItem = ({ icon: Icon, text }) => (
  <div className="flex items-center gap-3 px-8 py-4 mx-4 bg-white/5 border border-white/10 rounded-2xl glass-panel whitespace-nowrap">
    <Icon className="w-6 h-6 text-indigo-400" />
    <span className="text-lg font-medium text-gray-200">{text}</span>
  </div>
);

const FeatureCard = ({ title, description, icon: Icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ y: -10, scale: 1.02 }}
    className="glass-panel p-8 rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent flex flex-col items-center text-center group cursor-pointer"
  >
    <div className="p-4 bg-indigo-500/20 rounded-2xl mb-6 group-hover:bg-indigo-500/30 transition-colors">
      <Icon className="w-8 h-8 text-indigo-400" />
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

const Landing = ({ onJoin, roomId, setRoomId, username, setUsername }) => {
  const features = [
    {
      icon: Zap,
      title: "Real-time Execution",
      description: "Instantly compile and run JavaScript, Python, Java, and C++ code directly from your browser with zero setup."
    },
    {
      icon: Users,
      title: "Multiplayer Sync",
      description: "Collaborate seamlessly with your team using lightning-fast WebSockets. See exactly what everyone is typing."
    },
    {
      icon: Shield,
      title: "Secure Workspaces",
      description: "Your code is completely ephemeral. Isolated execution environments keep your collaborative sessions safe and clean."
    }
  ];

  const marqueeData = [
    { icon: Terminal, text: "React Frontend" },
    { icon: Globe2, text: "Node.js Backend" },
    { icon: Code2, text: "Monaco Editor" },
    { icon: Zap, text: "Socket.IO Sync" },
    { icon: Terminal, text: "C++ Support" },
    { icon: Globe2, text: "Python Environment" }
  ];

  return (
    <div className="min-h-screen w-full bg-[#0b0f19] overflow-x-hidden flex flex-col relative pb-20">
      
      {/* Navbar Placeholder */}
      <nav className="w-full p-6 flex items-center justify-between absolute top-0 z-50">
        <div className="flex items-center gap-3">
          <Code2 className="w-8 h-8 text-indigo-400" />
          <span className="text-xl font-bold tracking-wide text-white">CollabCode</span>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-6 flex flex-col lg:flex-row items-center justify-center gap-16 max-w-7xl mx-auto w-full flex-1">
        
        {/* Left: Text & Marquee Container */}
        <div className="flex-1 flex flex-col gap-8 max-w-2xl relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Now supporting 4+ Languages
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 mb-6 leading-tight">
              Code together, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                build faster.
              </span>
            </h1>
            <p className="text-lg text-gray-400 mb-10 leading-relaxed max-w-xl">
              Experience the next generation of collaborative development. 
              Write, run, and debug code in real-time with your team from anywhere in the world.
            </p>
          </motion.div>
        </div>

        {/* Right: Join Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl blur-xl opacity-20 animate-pulse" />
          <div className="glass-panel p-8 rounded-3xl relative">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Join a Workspace</h2>
              <p className="text-gray-400 text-sm">Enter your details to start collaborating</p>
            </div>

            <form onSubmit={onJoin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                <input
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="e.g. Alex"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Room ID</label>
                <input
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="e.g. team-alpha"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                />
              </div>
              <button 
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-[1.02] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
              >
                Enter Editor <Zap className="w-5 h-5" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>

      {/* Marquee Slider */}
      <div className="w-full py-12 relative overflow-hidden flex items-center border-y border-white/5 bg-black/20 my-10">
        <div className="absolute left-0 w-32 h-full bg-gradient-to-r from-[#0b0f19] to-transparent z-10" />
        <div className="absolute right-0 w-32 h-full bg-gradient-to-l from-[#0b0f19] to-transparent z-10" />
        
        <div className="flex animate-marquee">
          {/* Double the array for seamless infinite scroll */}
          {[...marqueeData, ...marqueeData].map((item, idx) => (
            <MarqueeItem key={idx} icon={item.icon} text={item.text} />
          ))}
        </div>
      </div>

      {/* Feature Cards */}
      <div className="max-w-7xl mx-auto w-full px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Why choose CollabCode?</h2>
          <p className="text-gray-400">Everything you need to build software together, instantly.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <FeatureCard 
              key={idx}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              delay={0.4 + (idx * 0.2)}
            />
          ))}
        </div>
      </div>

    </div>
  );
};

export default Landing;
