'use client'

import { useScroll } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useLoading } from './Providers'

export default function ScrollyCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const [images, setImages] = useState<HTMLImageElement[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    // Progress local to this 500vh intro, so all 120 frames play in sync
    // with the Overlay text scenes. The previous global page progress only
    // reached ~0.30 by the end of the intro, so frames 37-119 never showed.
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })
    const { setLoadingProgress } = useLoading()

    // Configuration
    const frameCount = 120 // Based on the file list (frame_000 to frame_119)

    // The intro only needs its first frame before it can be shown. Loading every
    // frame before dismissing the preloader made first visits unnecessarily slow.
    useEffect(() => {
        const loadedImages: HTMLImageElement[] = new Array(frameCount).fill(null)

        const loadImage = (index: number, priority: 'high' | 'low' = 'low') => {
            return new Promise<void>((resolve) => {
                const img = new Image()
                const frameIndex = index.toString().padStart(3, '0')
                img.fetchPriority = priority
                img.decoding = 'async'
                img.src = `/sequence/frame_${frameIndex}.webp`
                img.onload = () => {
                    loadedImages[index] = img
                    resolve()
                }
                img.onerror = () => {
                    console.error(`Failed to load frame ${index}`)
                    resolve()
                }
            })
        }

        const preloadRemainingFrames = async () => {
            const batchSize = 12
            for (let i = 1; i < frameCount; i += batchSize) {
                await Promise.all(
                    Array.from({ length: Math.min(batchSize, frameCount - i) }, (_, offset) =>
                        loadImage(i + offset)
                    )
                )
                // Make newly available frames usable without blocking the page.
                setImages([...loadedImages])
            }
            setIsLoaded(true)
        }

        const loadInitialFrame = async () => {
            await loadImage(0, 'high')
            setImages([...loadedImages])
            setLoadingProgress(100)

            // Let the browser paint the first frame and finish the preloader exit
            // before using network bandwidth for the rest of the animation.
            window.setTimeout(() => {
                void preloadRemainingFrames()
            }, 0)
        }

        void loadInitialFrame()
    }, [setLoadingProgress])

    // A completed sequence is useful for diagnostics, but it should never gate
    // the first render.
    useEffect(() => {
        if (isLoaded) {
            setLoadingProgress(100)
        }
    }, [isLoaded, setLoadingProgress])

    // Render loop
    useEffect(() => {
        // We render whatever we have. If images[index] is null, we show nothing or previous frame.
        if (!canvasRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // One pending frame at most: scroll fires many events per frame, and
        // each full-screen drawImage is expensive enough to stack up.
        let rafPending = false

        // Render function
        const renderFrame = (progress: number) => {
            // Map progress (0-1) to frame index
            const index = Math.min(
                frameCount - 1,
                Math.floor(progress * frameCount)
            )

            // Fallback: search backwards for a loaded frame if current isn't loaded
            let img = images[index]
            if (!img) {
                for (let i = index - 1; i >= 0; i--) {
                    if (images[i]) {
                        img = images[i]
                        break
                    }
                }
            }

            if (img) {
                // Object-fit: cover logic, in CSS pixels (the context is
                // scaled by DPR below, so draw coordinates stay in CSS px).
                const w = canvas.clientWidth
                const h = canvas.clientHeight
                const hRatio = w / img.width
                const vRatio = h / img.height
                const ratio = Math.max(hRatio, vRatio) * 1.2

                const centerShift_x = (w - img.width * ratio) / 2
                const centerShift_y = (h - img.height * ratio) / 2

                ctx.clearRect(0, 0, w, h)
                ctx.drawImage(
                    img,
                    0,
                    0,
                    img.width,
                    img.height,
                    centerShift_x,
                    centerShift_y,
                    img.width * ratio,
                    img.height * ratio
                )
            }
        }

        // Size the backing store for the display, capped at 2x DPR so retina
        // screens stay sharp without paying for a 3x backing store on every
        // scroll frame. Setting width/height resets context state, so the
        // transform is applied after sizing.
        const resizeCanvas = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            canvas.width = Math.floor(window.innerWidth * dpr)
            canvas.height = Math.floor(window.innerHeight * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            renderFrame(scrollYProgress.get()) // Initial render
        }

        // Debounce resize
        let resizeTimeout: NodeJS.Timeout
        const handleResize = () => {
            clearTimeout(resizeTimeout)
            resizeTimeout = setTimeout(resizeCanvas, 100)
        }

        window.addEventListener('resize', handleResize)
        resizeCanvas()

        // Subscribe to scroll changes
        const unsubscribe = scrollYProgress.on('change', (latest) => {
            if (rafPending) return
            rafPending = true
            requestAnimationFrame(() => {
                rafPending = false
                renderFrame(latest)
            })
        })

        return () => {
            window.removeEventListener('resize', handleResize)
            clearTimeout(resizeTimeout)
            unsubscribe()
        }
    }, [scrollYProgress, images])

    return (
        <div
            ref={containerRef}
            className="h-[500vh] w-full relative"
            role="img"
            aria-label="3D scrolling animation sequence showing technical visualization"
        >
            <div className="sticky top-0 h-screen w-full overflow-hidden">
                <canvas ref={canvasRef} className="block w-full h-full" />
            </div>
        </div>
    )
}
