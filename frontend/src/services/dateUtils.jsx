class DateUtilsService {
  constructor() {
    this.locale = 'id-ID';
    this.timezone = 'Asia/Jakarta';
  }

  // Get current date in various formats
  now() {
    return new Date();
  }

  today() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }

  tomorrow() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  yesterday() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  // Parse date string
  parse(dateString, format = 'iso') {
    if (!dateString) return null;

    if (format === 'iso') {
      return new Date(dateString);
    }

    if (format === 'local') {
      const [day, month, year] = dateString.split(/[-\/]/);
      return new Date(year, month - 1, day);
    }

    if (format === 'sql') {
      const [year, month, day] = dateString.split('-');
      return new Date(year, month - 1, day);
    }

    return new Date(dateString);
  }

  // Format date for different uses
  formatForAPI(date) {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  formatForDisplay(date, options = {}) {
    if (!date) return '-';
    
    const d = new Date(date);
    const {
      includeTime = false,
      includeDay = false,
      shortMonth = false
    } = options;

    const day = d.getDate().toString().padStart(2, '0');
    const month = shortMonth 
      ? (d.getMonth() + 1).toString().padStart(2, '0')
      : this.getMonthName(d.getMonth(), shortMonth);
    const year = d.getFullYear();
    const time = includeTime 
      ? `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
      : '';

    if (includeDay) {
      const dayName = this.getDayName(d.getDay());
      return `${dayName}, ${day} ${month} ${year} ${time}`.trim();
    }

    if (shortMonth) {
      return `${day}/${month}/${year} ${time}`.trim();
    }

    return `${day} ${month} ${year} ${time}`.trim();
  }

  // Get month name
  getMonthName(monthIndex, short = false) {
    const months = short
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
      : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    return months[monthIndex];
  }

  // Get day name
  getDayName(dayIndex, short = false) {
    const days = short
      ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
      : ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    
    return days[dayIndex];
  }

  // Date arithmetic
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  addMonths(date, months) {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  }

  addYears(date, years) {
    const result = new Date(date);
    result.setFullYear(result.getFullYear() + years);
    return result;
  }

  subtractDays(date, days) {
    return this.addDays(date, -days);
  }

  subtractMonths(date, months) {
    return this.addMonths(date, -months);
  }

  subtractYears(date, years) {
    return this.addYears(date, -years);
  }

  // Date differences
  diffInDays(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  diffInHours(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60));
  }

  diffInMinutes(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60));
  }

  diffInMonths(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
  }

  diffInYears(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d2.getFullYear() - d1.getFullYear();
  }

  // Date comparisons
  isSameDay(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.toDateString() === d2.toDateString();
  }

  isSameMonth(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();
  }

  isSameYear(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear();
  }

  isBefore(date1, date2) {
    return new Date(date1) < new Date(date2);
  }

  isAfter(date1, date2) {
    return new Date(date1) > new Date(date2);
  }

  isBetween(date, start, end) {
    const d = new Date(date);
    return d >= new Date(start) && d <= new Date(end);
  }

  isToday(date) {
    return this.isSameDay(date, new Date());
  }

  isTomorrow(date) {
    return this.isSameDay(date, this.tomorrow());
  }

  isYesterday(date) {
    return this.isSameDay(date, this.yesterday());
  }

  isFuture(date) {
    return new Date(date) > new Date();
  }

  isPast(date) {
    return new Date(date) < new Date();
  }

  isWeekend(date) {
    const day = new Date(date).getDay();
    return day === 0 || day === 6;
  }

  isWeekday(date) {
    return !this.isWeekend(date);
  }

  // Date ranges
  getStartOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  getEndOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  }

  getEndOfWeek(date) {
    const d = this.getStartOfWeek(date);
    d.setDate(d.getDate() + 6);
    return this.getEndOfDay(d);
  }

  getStartOfMonth(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }

  getEndOfMonth(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  getStartOfYear(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), 0, 1);
  }

  getEndOfYear(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), 11, 31, 23, 59, 59, 999);
  }

  // Get date ranges for common periods
  getTodayRange() {
    return {
      start: this.getStartOfDay(new Date()),
      end: this.getEndOfDay(new Date())
    };
  }

  getThisWeekRange() {
    return {
      start: this.getStartOfWeek(new Date()),
      end: this.getEndOfWeek(new Date())
    };
  }

  getThisMonthRange() {
    return {
      start: this.getStartOfMonth(new Date()),
      end: this.getEndOfMonth(new Date())
    };
  }

  getThisYearRange() {
    return {
      start: this.getStartOfYear(new Date()),
      end: this.getEndOfYear(new Date())
    };
  }

  getLastDays(days) {
    const end = new Date();
    const start = this.subtractDays(end, days);
    return {
      start: this.getStartOfDay(start),
      end: this.getEndOfDay(end)
    };
  }

  // Age calculation
  calculateAge(birthDate, asOf = new Date()) {
    const birth = new Date(birthDate);
    const today = new Date(asOf);
    
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  }

  // Donation eligibility
  getNextDonationDate(lastDonationDate, gender = 'L') {
    if (!lastDonationDate) return new Date();
    
    const last = new Date(lastDonationDate);
    const monthsToAdd = gender === 'L' ? 3 : 4;
    
    return this.addMonths(last, monthsToAdd);
  }

  canDonate(lastDonationDate, gender = 'L') {
    if (!lastDonationDate) return true;
    
    const nextDate = this.getNextDonationDate(lastDonationDate, gender);
    return new Date() >= nextDate;
  }

  // Blood stock freshness
  isBloodFresh(collectionDate, daysThreshold = 35) {
    const collected = new Date(collectionDate);
    const daysOld = this.diffInDays(collected, new Date());
    return daysOld <= daysThreshold;
  }

  // Indonesian holiday check
  isIndonesianHoliday(date) {
    const holidays = [
      '01-01', // Tahun Baru
      '02-10', // Tahun Baru Imlek
      '03-11', // Isra Miraj
      '03-29', // Wafat Yesus Kristus
      '03-31', // Hari Raya Nyepi
      '04-10', // Idul Fitri
      '04-11', // Idul Fitri
      '05-01', // Hari Buruh
      '05-09', // Kenaikan Yesus Kristus
      '05-23', // Hari Raya Waisak
      '06-01', // Hari Lahir Pancasila
      '06-17', // Idul Adha
      '07-07', // Tahun Baru Islam
      '08-17', // Hari Kemerdekaan
      '09-16', // Maulid Nabi Muhammad
      '12-25'  // Hari Natal
    ];

    const d = new Date(date);
    const monthDay = `${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
    
    return holidays.includes(monthDay);
  }

  // Working days calculation
  getWorkingDays(startDate, endDate, excludeHolidays = true) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let count = 0;
    let current = new Date(start);

    while (current <= end) {
      if (current.getDay() !== 0 && current.getDay() !== 6) {
        if (!excludeHolidays || !this.isIndonesianHoliday(current)) {
          count++;
        }
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  }

  // Date validation
  isValidDate(date) {
    const d = new Date(date);
    return d instanceof Date && !isNaN(d);
  }

  isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  // Timestamp helpers
  toTimestamp(date) {
    return new Date(date).getTime();
  }

  fromTimestamp(timestamp) {
    return new Date(timestamp);
  }

  // Format for SQL
  toSQLDate(date) {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().slice(0, 19).replace('T', ' ');
  }

  // Format for input type="date"
  toInputDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  // Format for input type="datetime-local"
  toInputDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().slice(0, 16);
  }

  // Get timezone offset
  getTimezoneOffset(date = new Date()) {
    return date.getTimezoneOffset();
  }

  // Convert to timezone
  toTimezone(date, timezone) {
    // Basic implementation - for production use a library like moment-timezone
    const d = new Date(date);
    return d;
  }

  // Sort dates
  sortAscending(dates) {
    return [...dates].sort((a, b) => new Date(a) - new Date(b));
  }

  sortDescending(dates) {
    return [...dates].sort((a, b) => new Date(b) - new Date(a));
  }

  // Get unique dates
  uniqueDates(dates) {
    const unique = new Set();
    dates.forEach(date => {
      unique.add(new Date(date).toDateString());
    });
    return Array.from(unique).map(d => new Date(d));
  }

  // Group dates by period
  groupByMonth(dates) {
    const grouped = {};
    dates.forEach(date => {
      const d = new Date(date);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(d);
    });
    return grouped;
  }

  groupByYear(dates) {
    const grouped = {};
    dates.forEach(date => {
      const d = new Date(date);
      const key = d.getFullYear();
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(d);
    });
    return grouped;
  }

  groupByWeek(dates) {
    const grouped = {};
    dates.forEach(date => {
      const d = new Date(date);
      const startOfWeek = this.getStartOfWeek(d);
      const key = startOfWeek.toDateString();
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(d);
    });
    return grouped;
  }
}

// Create singleton instance
const dateUtilsService = new DateUtilsService();

export default dateUtilsService;