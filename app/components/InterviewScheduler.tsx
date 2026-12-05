'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Globe, ChevronLeft, ChevronRight, Loader2, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { PopupModal, useCalendlyEventListener } from 'react-calendly';
import { trackEvent } from '@/lib/analytics';

// Types
interface CalendlyUser {
    resource: {
        avatar_url: string;
        name: string;
        scheduling_url: string;
        uri: string;
    }
}

interface CalendlyEventType {
    uri: string;
    name: string;
    duration: number;
    scheduling_url: string;
}

interface TimeSlot {
    start_time: string;
    status: string;
}

// Error kinds returned by the /api/calendly/* routes. The scheduler turns
// each into a friendly message instead of showing API internals.
type ApiErrorCode = 'config' | 'auth' | 'rate_limited' | 'upstream' | 'bad_request' | 'aborted';

// One Calendly API call from the browser, retrying once on a rate limit
// (after 2s) or a transient network failure (after 1s). Auth and config
// errors are never retried. An aborted request reports 'aborted' so the
// caller can ignore it: a newer request has superseded it.
async function fetchCalendlyJson(
    url: string,
    signal?: AbortSignal
): Promise<{ data: any; code: ApiErrorCode | null }> {
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await fetch(url, { signal });
            const data = await res.json().catch(() => ({}));
            if (res.ok) return { data, code: null };
            const code = (typeof data?.code === 'string' ? data.code : 'upstream') as ApiErrorCode;
            if (res.status === 429 && attempt === 0 && !signal?.aborted) {
                await new Promise((r) => setTimeout(r, 2000));
                continue;
            }
            return { data, code };
        } catch (err) {
            if ((err as Error)?.name === 'AbortError' || signal?.aborted) {
                return { data: null, code: 'aborted' };
            }
            if (attempt === 0) {
                await new Promise((r) => setTimeout(r, 1000));
                continue;
            }
            return { data: null, code: 'upstream' };
        }
    }
    return { data: null, code: 'upstream' };
}

export default function InterviewScheduler() {
    // State
    const [user, setUser] = useState<CalendlyUser | null>(null);
    const [eventTypes, setEventTypes] = useState<CalendlyEventType[]>([]);
    const [selectedEventType, setSelectedEventType] = useState<CalendlyEventType | null>(null);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [bookingUrl, setBookingUrl] = useState('');
    const [is24Hour, setIs24Hour] = useState(false);
    // The scheduler used to spin forever when Calendly was unreachable
    // (e.g. no CALENDLY_API_TOKEN in Vercel). It now fails visibly, with
    // an email fallback and a retry. loadErrorCode distinguishes a missing
    // or invalid token (a setup problem) from Calendly being unreachable.
    const [loadErrorCode, setLoadErrorCode] = useState<ApiErrorCode | null>(null);
    const [retryKey, setRetryKey] = useState(0);
    // Slot revalidation: the picked slot is confirmed with Calendly right
    // before the popup opens, so a slot taken in the meantime never opens
    // a popup for a time that no longer exists.
    const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
    const [revalidating, setRevalidating] = useState(false);
    const [revalidatingSlot, setRevalidatingSlot] = useState<string | null>(null);
    const [slotsNotice, setSlotsNotice] = useState<string | null>(null);
    // Confirmation shown after Calendly reports the booking scheduled.
    const [booked, setBooked] = useState<{ start: string; end: string } | null>(null);

    // Refs for values async callbacks need fresh (state in a closure goes
    // stale while a fetch is in flight).
    const selectedDateRef = useRef<Date | null>(null);
    const slotsAbortRef = useRef<AbortController | null>(null);

    // Timezone State
    const [selectedTimeZone, setSelectedTimeZone] = useState('');
    const [timeZoneList, setTimeZoneList] = useState<{ value: string; label: string }[]>([]);

    // Calendly reports the booking through the popup iframe. Show the
    // confirmation panel with the time the visitor actually booked.
    useCalendlyEventListener({
        onEventScheduled: () => {
            if (!selectedSlot || !selectedEventType) return;
            const start = new Date(selectedSlot.start_time);
            const end = new Date(start.getTime() + (selectedEventType.duration || 30) * 60000);
            setBooked({ start: selectedSlot.start_time, end: end.toISOString() });
            setIsBookingOpen(false);
            trackEvent('booking_scheduled');
        },
    });

    // Initialize Timezones
    useEffect(() => {
        const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setSelectedTimeZone(localTz);

        // Generate list of timezones with UTC offsets
        const tzs = Intl.supportedValuesOf('timeZone').map(tz => {
            try {
                // Get offset string (e.g., "GMT-5")
                const dateStr = new Date().toLocaleString('en-US', { timeZone: tz, timeZoneName: 'shortOffset' });
                const offset = dateStr.split(' ').pop() || ''; // Extract "GMT-5"
                return { value: tz, label: `(${offset}) ${tz.replace(/_/g, ' ')}` };
            } catch (e) {
                return { value: tz, label: tz };
            }
        });

        setTimeZoneList(tzs.sort((a, b) => a.label.localeCompare(b.label)));
    }, []);

    // Fetch User and Event Types on Mount
    useEffect(() => {
        async function init() {
            setLoadErrorCode(null);
            const { data: userData, code: userCode } = await fetchCalendlyJson('/api/calendly/user');
            if (!userData?.resource) {
                setLoadErrorCode(userCode || 'upstream');
                return;
            }
            setUser(userData);

            const { data: typesData, code: typesCode } = await fetchCalendlyJson(
                `/api/calendly/event-types?userUri=${encodeURIComponent(userData.resource.uri)}`
            );
            if (typesData?.collection) {
                setEventTypes(typesData.collection);
                // Find a 30 min meeting or default to first
                const thirtyMin = typesData.collection.find((t: CalendlyEventType) => t.duration === 30) || typesData.collection[0];
                setSelectedEventType(thirtyMin);
            } else {
                setLoadErrorCode(typesCode || 'upstream');
            }
        }
        init();
    }, [retryKey]);

    // Calendar Generation Helpers
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const isCurrentMonth = (date: Date) => {
        const now = new Date();
        return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    };

    const handlePrevMonth = () => {
        if (isCurrentMonth(currentDate)) return;
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    // The Local Day window for a date, as ISO strings. The start is clamped
    // to now when the date is today, so Calendly never gets a start_time in
    // the past. The end covers the full local day, including evening slots
    // for negative UTC offsets.
    const dayWindow = (date: Date) => {
        const localStart = new Date(date);
        localStart.setHours(0, 0, 0, 0);

        const localEnd = new Date(date);
        localEnd.setHours(23, 59, 59, 999);

        const now = new Date();
        const queryStart = localStart < now ? now : localStart;
        return { startStr: queryStart.toISOString(), endStr: localEnd.toISOString() };
    };

    const availabilityUrl = (date: Date) => {
        if (!user || !selectedEventType) return '';
        const { startStr, endStr } = dayWindow(date);
        return `/api/calendly/availability?userUri=${encodeURIComponent(user.resource.uri)}&eventTypeUri=${encodeURIComponent(selectedEventType.uri)}&startTime=${startStr}&endTime=${endStr}`;
    };

    // Fetch the future slots for a day. Aborts any in-flight fetch so a
    // fast date change never shows stale times. Returns null on error.
    const fetchSlotsFor = async (date: Date): Promise<TimeSlot[] | null> => {
        const url = availabilityUrl(date);
        if (!url) return null;
        slotsAbortRef.current?.abort();
        const controller = new AbortController();
        slotsAbortRef.current = controller;
        const { data, code } = await fetchCalendlyJson(url, controller.signal);
        if (code === 'aborted') return null;
        if (!data?.collection) {
            console.error('Failed to fetch slots:', code);
            return null;
        }
        const now = new Date();
        return (data.collection as TimeSlot[]).filter(
            (slot) => new Date(slot.start_time).getTime() > now.getTime()
        );
    };

    const handleDateClick = async (day: number) => {
        if (loadingSlots) return;
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(date);
        selectedDateRef.current = date;
        setSlotsNotice(null);
        setSelectedSlot(null);

        if (!selectedEventType || !user) return;

        setLoadingSlots(true);
        setAvailableSlots([]); // Clear slots to prevent stale data

        try {
            const slots = await fetchSlotsFor(date);
            // A newer date click may have superseded this fetch.
            if (selectedDateRef.current?.toDateString() !== date.toDateString()) return;
            if (slots === null) {
                setSlotsNotice('Could not load times for this day. Please try again.');
                return;
            }
            setAvailableSlots(slots);
        } finally {
            setLoadingSlots(false);
        }
    };

    const handleTimeSelect = async (slot: TimeSlot) => {
        if (!selectedEventType || !user || !selectedDate || revalidating) return;
        const day = selectedDate;
        setRevalidating(true);
        setRevalidatingSlot(slot.start_time);
        setSlotsNotice(null);
        try {
            // Revalidate: the slot list may be minutes old. Confirm the
            // picked time is still free before opening Calendly.
            const slots = await fetchSlotsFor(day);
            if (selectedDateRef.current?.toDateString() !== day.toDateString()) return;
            if (slots === null) {
                setSlotsNotice('Could not confirm that time. Please try again in a moment.');
                return;
            }
            const stillFree = slots.some(
                (s) => s.start_time === slot.start_time && new Date(s.start_time).getTime() > Date.now()
            );
            if (!stillFree) {
                setAvailableSlots(slots);
                setSlotsNotice('That time was just taken. Here are the updated times for this day.');
                return;
            }
            setSelectedSlot(slot);
            setBookingUrl(selectedEventType.scheduling_url);
            trackEvent('booking_open');
            setIsBookingOpen(true);
        } finally {
            setRevalidating(false);
            setRevalidatingSlot(null);
        }
    };

    const formatDay = (iso: string) =>
        new Date(iso).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            timeZone: selectedTimeZone || undefined,
        });

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: !is24Hour,
            timeZone: selectedTimeZone || undefined,
        });

    const resetBooking = () => {
        setBooked(null);
        setSelectedSlot(null);
        setSelectedDate(null);
        selectedDateRef.current = null;
        setAvailableSlots([]);
        setSlotsNotice(null);
    };

    // Render Calendar Grid
    const renderCalendarDays = () => {
        const daysInMonth = getDaysInMonth(currentDate);
        const firstDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Empty slots for previous month
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-11 w-full" />);
        }

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const isToday = new Date().toDateString() === date.toDateString();
            const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
            const dayLabel = date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            });

            days.push(
                <button
                    key={i}
                    onClick={() => !isPast && handleDateClick(i)}
                    disabled={isPast || loadingSlots}
                    aria-label={dayLabel}
                    aria-pressed={isSelected}
                    className={`
                        h-11 w-full flex items-center justify-center text-sm rounded-lg transition-all relative font-medium
                        focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2
                        ${isSelected
                            ? 'bg-white text-black'
                            : isPast
                                ? 'text-zinc-600 cursor-not-allowed'
                                : 'text-zinc-300 hover:bg-white/5'
                        }
                    `}
                >
                    {i}
                    {isToday && !isSelected && (
                        <span className="absolute bottom-1 w-1 h-1 bg-white rounded-full"></span>
                    )}
                </button>
            );
        }
        return days;
    };

    if (loadErrorCode) {
        const isConfig = loadErrorCode === 'config' || loadErrorCode === 'auth';
        return (
            <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-center gap-4 bg-white/[0.06] backdrop-blur-2xl text-zinc-100 rounded-[28px] border border-white/10 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6),0_2px_8px_rgba(0,0,0,0.3)] p-8">
                <h2 className="text-xl font-bold text-white">Scheduler unavailable</h2>
                <p className="text-zinc-400 text-sm max-w-md">
                    {isConfig
                        ? 'Booking is not set up right now. Email me directly and we will find a time.'
                        : 'The booking calendar could not be reached. Please try again, or email me directly.'}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    <a
                        href="mailto:naveens0519@gmail.com?subject=Book%20a%20call"
                        className="px-5 py-2.5 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors text-sm"
                    >
                        Email to book
                    </a>
                    <button
                        onClick={() => setRetryKey((k) => k + 1)}
                        className="px-5 py-2.5 border border-white/15 text-zinc-200 font-semibold rounded-xl hover:bg-white/10 transition-colors text-sm"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    if (booked) {
        return (
            <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-center gap-4 bg-white/[0.06] backdrop-blur-2xl text-zinc-100 rounded-[28px] border border-white/10 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6),0_2px_8px_rgba(0,0,0,0.3)] p-8">
                <CheckCircle2 className="w-12 h-12 text-white" />
                <h2 className="text-xl font-bold text-white">You&apos;re scheduled!</h2>
                <p className="text-zinc-300 text-sm max-w-md">
                    {selectedEventType?.name || 'Introductory conversation'}
                </p>
                <div className="text-zinc-400 text-sm space-y-1">
                    <p>{formatDay(booked.start)}</p>
                    <p>
                        {formatTime(booked.start)} to {formatTime(booked.end)}
                        {selectedTimeZone ? ` (${selectedTimeZone})` : ''}
                    </p>
                    <p>{selectedEventType?.duration || 30} min, Google Meet</p>
                </div>
                <p className="text-zinc-400 text-sm max-w-md">
                    A calendar invite and confirmation email are on the way. Reschedule and cancel
                    links are in that email.
                </p>
                <button
                    onClick={resetBooking}
                    className="px-5 py-2.5 border border-white/15 text-zinc-200 font-semibold rounded-xl hover:bg-white/10 transition-colors text-sm"
                >
                    Book another time
                </button>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="w-full h-[600px] flex items-center justify-center text-zinc-500">
                <Loader2 className="animate-spin mr-2" /> Loading scheduler...
            </div>
        );
    }

    return (
        <>
            <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Let&apos;s have a conversation.</h2>
                <p className="text-zinc-400 text-sm mt-1">
                    An introductory conversation about experience, opportunities, and working
                    together. No preparation needed.
                    {selectedEventType ? ` ${selectedEventType.duration} min, Google Meet.` : ''}
                </p>
            </div>
            <div className="flex flex-col lg:flex-row w-full bg-white/[0.06] backdrop-blur-2xl text-zinc-100 rounded-[28px] overflow-hidden border border-white/10 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6),0_2px_8px_rgba(0,0,0,0.3)] h-auto lg:h-[480px]">
                {/* Left Panel: Profile & Details */}
                <div className="w-full lg:w-[300px] p-8 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col bg-white/[0.03]">
                    <div className="mb-8">
                        {user.resource.avatar_url && (
                            <div className="w-12 h-12 rounded-full overflow-hidden mb-4 border border-white/15">
                                <img src={user.resource.avatar_url} alt={user.resource.name} className="w-full h-full object-cover" />
                            </div>
                        )}
                        <h2 className="text-zinc-400 font-medium text-sm mb-1">{user.resource.name}</h2>
                        <h1 className="text-xl font-bold text-white mb-6">
                            {selectedEventType?.name || "30 Min Meeting"}
                        </h1>
                    </div>

                    <div className="space-y-4 text-sm">
                        <div className="flex items-center gap-3 text-zinc-400">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Requires confirmation</span>
                        </div>
                        <div className="flex items-center gap-3 text-zinc-400">
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>{selectedEventType?.duration || 30}m</span>
                        </div>
                        <div className="flex items-center gap-3 text-zinc-400">
                            <div className="w-4 h-4 rounded-sm bg-white/5 flex items-center justify-center">
                                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="currentColor">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm0-8h-2V7h2v2z" opacity="0" />
                                    <path d="M22 14.5v-9c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2zm-8-3.5l6-4v11l-6-4v-3z" />
                                </svg>
                            </div>
                            <span>Google Meet</span>
                        </div>

                        {/* Timezone Selector */}
                        <div className="flex items-center gap-2 text-zinc-400 pt-4 cursor-pointer hover:text-white transition-colors">
                            <Globe className="w-4 h-4 shrink-0" />
                            <select
                                value={selectedTimeZone}
                                onChange={(e) => setSelectedTimeZone(e.target.value)}
                                aria-label="Timezone"
                                className="bg-transparent text-xs appearance-none focus:outline-none cursor-pointer w-full"
                            >
                                {timeZoneList.map((tz) => (
                                    <option key={tz.value} value={tz.value} className="bg-zinc-900 text-zinc-300">
                                        {tz.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronRight className="w-3 h-3 rotate-90 opacity-50" />
                        </div>
                    </div>
                </div>

                {/* Middle Panel: Calendar */}
                <div className="flex-1 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-white/[0.08]">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-medium text-white">
                            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </h3>
                        <div className="flex gap-2">
                            <button
                                onClick={handlePrevMonth}
                                disabled={isCurrentMonth(currentDate)}
                                aria-label="Previous month"
                                className="p-2 hover:bg-white/5 rounded-full text-zinc-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-white"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleNextMonth}
                                aria-label="Next month"
                                className="p-2 hover:bg-white/5 rounded-full text-zinc-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-white"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-4 text-center">
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                            <div key={day} className="text-xs font-semibold text-zinc-500 tracking-wider mb-2">{day}</div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {renderCalendarDays()}
                    </div>
                </div>

                {/* Right Panel: Time Slots */}
                <div className="w-full lg:w-[320px] flex flex-col h-[350px] lg:h-full border-l border-white/[0.08] bg-white/[0.03]">
                    {/* Header for Time Slots */}
                    <div className="p-6 border-b border-white/[0.08] z-10 shrink-0">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-zinc-300">
                                {selectedDate
                                    ? selectedDate.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit' })
                                    : 'Select a date'}
                            </span>
                            <div className="flex bg-white/5 rounded p-0.5">
                                <button
                                    onClick={() => setIs24Hour(false)}
                                    aria-label="12 hour format"
                                    aria-pressed={!is24Hour}
                                    className={`px-2 py-1 text-[10px] rounded font-medium transition-colors ${!is24Hour ? 'bg-white/15 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                                    12h
                                </button>
                                <button
                                    onClick={() => setIs24Hour(true)}
                                    aria-label="24 hour format"
                                    aria-pressed={is24Hour}
                                    className={`px-2 py-1 text-[10px] rounded font-medium transition-colors ${is24Hour ? 'bg-white/15 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                                    24h
                                </button>
                            </div>
                        </div>
                        {selectedTimeZone && (
                            <p className="text-xs text-zinc-500 mt-2">
                                Showing times in {selectedTimeZone}
                            </p>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                        {slotsNotice && (
                            <p role="status" className="text-sm text-amber-200 bg-amber-400/10 border border-amber-300/20 rounded-lg px-3 py-2 mb-4">
                                {slotsNotice}
                            </p>
                        )}
                        <AnimatePresence mode="wait">
                            {selectedDate && (
                                <motion.div
                                    key={selectedDate.toISOString()}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    {loadingSlots ? (
                                        <div className="flex justify-center py-12">
                                            <Loader2 className="animate-spin text-zinc-600" />
                                        </div>
                                    ) : availableSlots.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-zinc-600 gap-2">
                                            <CalendarIcon className="w-8 h-8 opacity-20" />
                                            <span className="text-sm">No slots available</span>
                                        </div>
                                    ) : (
                                        availableSlots.map((slot, idx) => {
                                            const timeLabel = new Date(slot.start_time).toLocaleTimeString('en-US', {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                                hour12: !is24Hour,
                                                timeZone: selectedTimeZone
                                            });

                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleTimeSelect(slot)}
                                                    disabled={revalidating || loadingSlots}
                                                    aria-label={`Book ${timeLabel} on ${selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                                                    className="w-full py-3 px-4 rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/10 hover:-translate-y-px hover:text-white transition-all text-sm font-medium flex justify-center items-center gap-2 group disabled:opacity-50 disabled:cursor-wait disabled:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                                                >
                                                    {revalidatingSlot === slot.start_time && (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    )}
                                                    {timeLabel}
                                                </button>
                                            )
                                        })
                                    )}
                                </motion.div>
                            )}
                            {!selectedDate && (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-3">
                                    <div className="p-3 rounded-full bg-white/5">
                                        <CalendarIcon className="w-5 h-5 text-zinc-500" />
                                    </div>
                                    <span className="text-sm">Pick a date to view available times</span>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <PopupModal
                    url={bookingUrl}
                    prefill={selectedSlot ? { date: new Date(selectedSlot.start_time) } : undefined}
                    pageSettings={{
                        backgroundColor: '121212',
                        hideEventTypeDetails: false,
                        hideLandingPageDetails: false,
                        primaryColor: 'ffffff',
                        textColor: 'ffffff'
                    }}
                    rootElement={typeof document !== 'undefined' ? document.body : null as unknown as HTMLElement}
                    open={isBookingOpen}
                    onModalClose={() => setIsBookingOpen(false)}
                />
            </div>
            <p className="text-center text-sm text-zinc-500 mt-4">
                Can&apos;t find a suitable time?{' '}
                <a href="mailto:naveens0519@gmail.com?subject=Book%20a%20call" className="text-zinc-200 underline underline-offset-2 hover:text-white">
                    Email me directly
                </a>
                {selectedEventType && (
                    <>
                        {' '}or{' '}
                        <a href={selectedEventType.scheduling_url} target="_blank" rel="noopener noreferrer" className="text-zinc-200 underline underline-offset-2 hover:text-white">
                            book directly on Calendly
                        </a>
                    </>
                )}
            </p>
        </>
    );
}
