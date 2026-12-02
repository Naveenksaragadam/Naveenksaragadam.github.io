'use client'

import { motion } from 'framer-motion'

// AI & data platform tools from Naveen's AI FDE resume
const tools = [
    { name: 'Azure OpenAI', icon: 'https://cdn.simpleicons.org/microsoftazure/0078D4' },
    { name: 'Python', icon: 'https://cdn.simpleicons.org/python/3776AB' },
    { name: 'PySpark', icon: 'https://cdn.simpleicons.org/apachespark/E25A1C' },
    { name: 'LangChain', icon: 'https://cdn.simpleicons.org/langchain/000000' },
    { name: 'Kafka', icon: 'https://cdn.simpleicons.org/apachekafka/231F20' },
    { name: 'Snowflake', icon: 'https://cdn.simpleicons.org/snowflake/29B5E8' },
    { name: 'Databricks', icon: 'https://cdn.simpleicons.org/databricks/FF3621' },
    { name: 'FastAPI', icon: 'https://cdn.simpleicons.org/fastapi/009688' },
    { name: 'Kubernetes', icon: 'https://cdn.simpleicons.org/kubernetes/326CE5' },
    { name: 'Docker', icon: 'https://cdn.simpleicons.org/docker/2496ED' },
]

export default function UsesTile() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="group relative flex flex-col justify-center h-full min-h-[200px] rounded-3xl bg-[#0a0a0a] border border-white/5 overflow-hidden"
        >
            {/* Inner Content Container */}
            <div className="relative flex flex-col items-center justify-center gap-8 py-10 w-full">

                {/* Marquee Container - Masked */}
                <div className="relative w-full overflow-hidden mask-linear-gradient">
                    {/* Shadow/Fade Overlays for depth */}
                    <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#0a0a0a] to-transparent z-10" />
                    <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#0a0a0a] to-transparent z-10" />

                    <div className="flex w-max">
                        <motion.div
                            animate={{ x: "-50%" }}
                            transition={{
                                repeat: Infinity,
                                ease: "linear",
                                duration: 20
                            }}
                            className="flex gap-4 px-4"
                        >
                            {[...tools, ...tools].map((tool, index) => (
                                <div
                                    key={`${tool.name}-${index}`}
                                    className="relative w-16 h-16 flex-shrink-0 bg-zinc-900/80 rounded-2xl border border-white/5 flex flex-col items-center justify-center p-2 gap-1 group/icon hover:border-white/20 hover:bg-zinc-800 transition-all duration-300"
                                >
                                    <div className="relative w-8 h-8 flex items-center justify-center">
                                        <img
                                            src={tool.icon}
                                            alt={tool.name}
                                            className="w-full h-full object-contain filter grayscale group-hover/icon:grayscale-0 transition-all duration-300 opacity-60 group-hover/icon:opacity-100 group-hover/icon:scale-110"
                                        />
                                    </div>
                                    <span className="text-[8px] text-zinc-600 group-hover/icon:text-zinc-400 transition-colors truncate max-w-full px-0.5 text-center leading-none">{tool.name}</span>
                                </div>
                            ))}
                        </motion.div>
                    </div>
                </div>

                {/* Text Bottom - Centered */}
                <div className="text-center space-y-1 relative z-10">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">AI &amp; Data Toolkit</span>
                    <h3 className="text-base font-medium text-zinc-300">Technologies I use to build AI applications &amp; data platforms</h3>
                </div>
            </div>

            {/* Subtle interactive glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        </motion.div>
    )
}
