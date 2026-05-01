/**
 * Parse a show's date + time-string ("10:30 AM") into a JS Date object
 * Used to check if a show has already started/expired.
 */
const parseShowDateTime = (showDate, startTime) => {
  let dt = new Date(showDate);
  
  // Use UTC components to ensure we get the correct "calendar date" 
  // stored in the database, avoiding local timezone shifts.
  const calendarDate = new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  
  if (startTime) {
    const m = startTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (m) {
      let h = parseInt(m[1]);
      const min = parseInt(m[2]);
      const period = m[3].toUpperCase();
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      calendarDate.setHours(h, min, 0, 0);
    }
  }
  return calendarDate;
};

const isShowExpired = (showDate, startTime) => {
  const showDateTime = parseShowDateTime(showDate, startTime);
  const now = new Date();
  
  // Debug log to catch the "Show Ended" issue
  if (showDateTime < now) {
    console.log(`[DEBUG] Show Expired: Show=${showDateTime.toLocaleString()}, Now=${now.toLocaleString()}, Status=EXPIRED`);
  } else {
    console.log(`[DEBUG] Show Active: Show=${showDateTime.toLocaleString()}, Now=${now.toLocaleString()}, Status=ACTIVE`);
  }
  
  return showDateTime < now;
};

module.exports = { parseShowDateTime, isShowExpired };
