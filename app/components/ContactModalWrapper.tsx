'use client'

import { useModal } from './Providers'
import ContactModal from './ContactModal'
import { trackEvent } from '@/lib/analytics'
import { useEffect, useRef } from 'react'

export default function ContactModalWrapper() {
    const { isContactModalOpen, setIsContactModalOpen } = useModal()
    const wasOpenRef = useRef(false)

    // One event per open, not per render.
    useEffect(() => {
        if (isContactModalOpen && !wasOpenRef.current) {
            trackEvent('contact_open')
        }
        wasOpenRef.current = isContactModalOpen
    }, [isContactModalOpen])

    return (
        <ContactModal
            isOpen={isContactModalOpen}
            onClose={() => setIsContactModalOpen(false)}
        />
    )
}
