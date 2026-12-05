'use client'

import { Turnstile } from '@marsidev/react-turnstile'

interface TurnstileWidgetProps {
    // Called with the verification token when Turnstile completes.
    // The token is single-use; the parent clears it and remounts this
    // widget (via the `resetKey`) after each submission.
    onToken: (token: string) => void
    onExpire?: () => void
    onError?: () => void
    // Change this value to remount a fresh widget (after a send, or
    // when the form resets). The parent owns it.
    resetKey?: number | string
}

// Cloudflare Turnstile widget for the message forms. Managed mode is
// mostly invisible for real visitors (a quick check, no puzzle) and
// challenges suspicious traffic. If the site key is not configured
// (NEXT_PUBLIC_TURNSTILE_SITE_KEY unset), this renders nothing and the
// form works without it, the same graceful fallback as the Resend key.
export default function TurnstileWidget({ onToken, onExpire, onError, resetKey }: TurnstileWidgetProps) {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    if (!siteKey) return null
    return (
        <div className="flex justify-center">
            <Turnstile
                key={resetKey}
                siteKey={siteKey}
                onSuccess={onToken}
                onExpire={onExpire}
                onError={onError}
                options={{ theme: 'auto' }}
            />
        </div>
    )
}
