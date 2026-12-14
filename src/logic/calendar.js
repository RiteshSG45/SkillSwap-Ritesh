function toIcsUtc(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    'T' +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(str = '') {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generates an RFC 5545 .ics calendar string for a booked SkillSwap session.
 */
export function buildSessionIcs({ session, offerTitle, mentorName }) {
  const startUtc = toIcsUtc(session.startAt);
  const endUtc = toIcsUtc(session.startAt + session.durationMin * 60_000);
  const stampUtc = toIcsUtc(session.createdAt || Date.now());
  const summary = escapeIcsText(`SkillSwap: ${offerTitle || 'Skill Session'}`);
  const description = escapeIcsText(
    `Booking ID: ${session.id}\nMentor: ${mentorName || 'Peer Mentor'}\nCredits: ${session.cost} cr`
  );

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SkillSwap//Peer Skill Exchange//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${session.id}@skillswap.local`,
    `DTSTAMP:${stampUtc}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadSessionIcs(params) {
  const ics = buildSessionIcs(params);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `skillswap-${params.session.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
