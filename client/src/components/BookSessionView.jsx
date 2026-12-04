import React, { useState } from 'react';
import { Star, Calendar, ChevronLeft, ChevronRight, Clock, CheckCircle2 } from 'lucide-react';

const DATES = [
  { day: 'Sun', num: '12', full: '2026-12-12' },
  { day: 'Mon', num: '13', full: '2026-12-13' },
  { day: 'Tue', num: '14', full: '2026-12-14' },
  { day: 'Wed', num: '15', full: '2026-12-15' },
  { day: 'Thu', num: '16', full: '2026-12-16' },
  { day: 'Fri', num: '17', full: '2026-12-17' },
  { day: 'Sat', num: '18', full: '2026-12-18' },
  { day: 'Sun', num: '19', full: '2026-12-19' },
  { day: 'Mon', num: '20', full: '2026-12-20' },
  { day: 'Tue', num: '21', full: '2026-12-21' },
  { day: 'Wed', num: '22', full: '2026-12-22' }
];

const SLOTS = ['7:00 PM - 8:00 PM', '8:00 PM - 9:00 PM'];

export default function BookSessionView({ mentors, sessions, onBookSession, userRole }) {
  const [selectedDate, setSelectedDate] = useState('2026-12-15');
  const [filterTag, setFilterTag] = useState('All Mentors');
  const [selectedSlots, setSelectedSlots] = useState({});
  const [topic, setTopic] = useState('MERN Architecture & Mock Interview');

  const tags = ['All Mentors', 'Full-Stack MERN', 'React & UI', 'Node.js & APIs', 'MongoDB', 'Interview Skills'];

  const filteredMentors = mentors.filter((m) => {
    if (filterTag === 'All Mentors') return true;
    return m.specialty?.toLowerCase().includes(filterTag.split(' ')[0].toLowerCase());
  });

  const isSlotBooked = (mentorId, slot) =>
    sessions.some(
      (s) =>
        String(s.mentorId) === String(mentorId) &&
        s.date === selectedDate &&
        s.timeSlot === slot &&
        s.status !== 'Rejected'
    );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Book a Session</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a date, mentor, and time slot — backed by MongoDB unique compound indexing
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Session topic..."
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 w-64 focus:outline-none focus:border-[#6C47FF]"
          />
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700">
            <Clock className="w-4 h-4 text-[#6C47FF]" />
            <span>{selectedDate}</span>
          </div>
        </div>
      </div>

      {/* Horizontal Date Strip (Inspired by Screenshot 2) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <p className="text-xs font-semibold text-slate-500 mb-3">Select Date (December 2026)</p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="p-2 rounded-full bg-[#6C47FF] text-white shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </span>
          {DATES.map((d) => {
            const active = selectedDate === d.full;
            return (
              <button
                key={d.full}
                onClick={() => setSelectedDate(d.full)}
                className={`flex-1 min-w-[64px] py-2.5 px-3 rounded-xl flex flex-col items-center transition cursor-pointer ${
                  active
                    ? 'bg-[#6C47FF] text-white shadow-md shadow-[#6C47FF]/25'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className={`text-[11px] ${active ? 'text-purple-100' : 'text-slate-400'}`}>{d.day}</span>
                <span className="text-sm font-bold mt-0.5">{d.num}</span>
              </button>
            );
          })}
          <span className="p-2 rounded-full bg-[#6C47FF] text-white shrink-0">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setFilterTag(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                filterTag === t
                  ? 'border-[#6C47FF] bg-[#6C47FF]/10 text-[#6C47FF]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Mentor Cards Grid (Inspired by Screenshot 2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {filteredMentors.map((mentor, idx) => {
          const slot1Booked = isSlotBooked(mentor._id, SLOTS[0]);
          const slot2Booked = isSlotBooked(mentor._id, SLOTS[1]);
          const allBooked = slot1Booked && slot2Booked;
          const activeSlot =
            selectedSlots[mentor._id] || (!slot1Booked ? SLOTS[0] : !slot2Booked ? SLOTS[1] : SLOTS[0]);

          const avatarBg = ['bg-emerald-700', 'bg-indigo-700', 'bg-amber-700', 'bg-teal-700'][idx % 4];

          return (
            <div
              key={mentor._id}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl ${avatarBg} text-white font-bold flex items-center justify-center text-sm shrink-0`}
                  >
                    {mentor.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 leading-tight">{mentor.name}</h4>
                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-500 mt-0.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-slate-700">{mentor.rating || 4.8}</span>
                    </div>
                    <p className="text-[11px] text-[#6C47FF] font-medium mt-0.5 line-clamp-1">
                      {mentor.specialty}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                    allBooked ? 'bg-purple-100 text-purple-400' : 'bg-[#6C47FF] text-white'
                  }`}
                >
                  {allBooked ? 'Reserved' : 'Available'}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-600 mb-2">Select a Slot</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SLOTS.map((slot) => {
                    const booked = isSlotBooked(mentor._id, slot);
                    const isSelected = activeSlot === slot && !booked;
                    return (
                      <button
                        key={slot}
                        disabled={booked}
                        onClick={() => setSelectedSlots({ ...selectedSlots, [mentor._id]: slot })}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${
                          booked
                            ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                            : isSelected
                            ? 'border-[#6C47FF] bg-[#6C47FF]/10 text-[#6C47FF]'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                disabled={allBooked || userRole !== 'student'}
                onClick={() =>
                  onBookSession({
                    mentorId: mentor._id,
                    topic,
                    date: selectedDate,
                    timeSlot: activeSlot
                  })
                }
                className={`w-full py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  allBooked || userRole !== 'student'
                    ? 'bg-purple-200 text-white cursor-not-allowed'
                    : 'bg-[#6C47FF] hover:bg-[#5835E8] text-white shadow-sm'
                }`}
              >
                {userRole !== 'student' ? 'Switch to Student to Book' : allBooked ? 'Fully Booked' : 'Book Now'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
