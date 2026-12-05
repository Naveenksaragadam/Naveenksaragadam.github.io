'use client'

import { useScroll } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useLoading } from './Providers'

// The cinematic intro, with an intentionally lighter version for the
// devices that need it:
// - Reduced motion: a single static first frame. No scroll-driven playback,
//   no preloading the other 119 frames.
// - Mobile / data-saver: every 3rd frame (40 of 120), a 300vh scroll
//   instead of 500vh, DPR capped at 1.5, smaller preload batches.
// - Desktop: the full 120-frame sequence as before.
// The sequence is 16.5 MB of WebP in total (~140 KB/frame); the first frame
// alone gates the preloader, the rest load on idle time so they never block
// first paint.
export default function ScrollyCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const [images, setImages] = useState<HTMLImageElement[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [isMobile, setIsMobile] = useState(false)
    const [reducedMotion, setReducedMotion] = useState(false)
    const [saveData, setSaveData] = useState(false)
    const [classified, setClassified] = useState(false)
    // Progress local to this intro, so all frames play in sync
    // with the Overlay text scenes. The previous global page progress only
    // reached ~0.30 by the end of the intro, so frames 37-119 never showed.
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })
    const { setLoadingProgress } = useLoading()

    // Configuration
    const frameCount = 120 // Based on the file list (frame_000 to frame_119)
    // Mobile / data-saver loads every 3rd frame; desktop loads every frame.
    const frameStep = isMobile || saveData ? 3 : 1
    const containerHeight = reducedMotion ? 'h-[100svh]' : isMobile || saveData ? 'h-[300vh]' : 'h-[500vh]'

    // Classify the device once (and on resize for the mobile breakpoint).
    useEffect(() => {
        const classify = () => {
            setIsMobile(window.matchMedia('(max-width: 768px)').matches)
            setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            setSaveData(
                (navigator as Navigator & { connection?: { saveData?: boolean } })
                    .connection?.saveData === true
            )
            setClassified(true)
        }
        classify()
        window.addEventListener('resize', classify)
        return () => window.removeEventListener('resize', classify)
    }, [])

    // The intro only needs its first frame before it can be shown. Loading every
    // frame before dismissing the preloader made first visits unnecessarily slow.
    // Runs once, after classification, so the frame step is final.
    useEffect(() => {
        if (!classified) return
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
            const batchSize = frameStep > 1 ? 6 : 12
            for (let i = frameStep; i < frameCount; i += frameStep) {
                const batch: number[] = []
                for (let j = i; j < Math.min(i + batchSize * frameStep, frameCount); j += frameStep) {
                    batch.push(j)
                }
                await Promise.all(batch.map((index) => loadImage(index)))
                // Make newly available frames usable without blocking the page.
                setImages([...loadedImages])
            }
            setIsLoaded(true)
        }

        const loadInitialFrame = async () => {
            await loadImage(0, 'high')
            setImages([...loadedImages])
            setLoadingProgress(100)

            // Reduced motion: the static first frame is the whole experience.
            if (reducedMotion) {
                setIsLoaded(true)
                return
            }

            // Let the browser paint the first frame and finish the preloader exit
            // before using network bandwidth for the rest of the animation.
            const idle =
                (window as Window & { requestIdleCallback?: (cb: () => void) => void })
                    .requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 500))
            idle(() => {
                void preloadRemainingFrames()
            })
        }

        void loadInitialFrame()
    }, [setLoadingProgress, frameStep, reducedMotion, classified])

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
            // Map progress (0-1) to a loaded frame index, stepping by frameStep
            // on mobile so the 40 loaded frames spread across the whole scroll.
            const stepped = Math.floor((progress * (frameCount - 1)) / frameStep) * frameStep
            const index = Math.min(frameCount - 1, stepped)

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

        // Size the backing store for the display, capped at 2x DPR on desktop
        // and 1.5x on mobile so retina screens stay sharp without paying for
        // a 3x backing store on every scroll frame. Setting width/height
        // resets context state, so the transform is applied after sizing.
        const resizeCanvas = () => {
            const dprCap = window.matchMedia('(max-width: 768px)').matches ? 1.5 : 2
            const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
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

        // Reduced motion: no scroll subscription at all — the frame is static.
        if (reducedMotion) {
            return () => {
                window.removeEventListener('resize', handleResize)
                clearTimeout(resizeTimeout)
            }
        }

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
    }, [scrollYProgress, images, frameStep, reducedMotion])

    return (
        <div
            ref={containerRef}
            className={`${containerHeight} w-full relative`}
            role="img"
            aria-label="3D scrolling animation sequence showing technical visualization"
        >
            <div className="sticky top-0 h-screen w-full overflow-hidden">
                <canvas ref={canvasRef} className="block w-full h-full" />
            </div>
        </div>
    )
}
