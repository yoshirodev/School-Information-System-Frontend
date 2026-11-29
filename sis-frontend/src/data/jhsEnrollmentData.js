
export const jhsSections = {
    "7": [
        { id: "7-A", name: "Grade 7 - A", adviser: "Unassigned" },
        { id: "7-B", name: "Grade 7 - B", adviser: "Unassigned" },
        { id: "7-C", name: "Grade 7 - C", adviser: "Unassigned" },
    ],

    "8": [
        { id: "8-A", name: "Grade 8 - A", adviser: "Unassigned" },
        { id: "8-B", name: "Grade 8 - B", adviser: "Unassigned" },
        { id: "8-C", name: "Grade 8 - C", adviser: "Unassigned" },
    ],

    "9": [
        { id: "9-A", name: "Grade 9 - A", adviser: "Unassigned" },
        { id: "9-B", name: "Grade 9 - B", adviser: "Unassigned" },
        { id: "9-C", name: "Grade 9 - C", adviser: "Unassigned" },
    ],

    "10": [
        { id: "10-A", name: "Grade 10 - A", adviser: "Unassigned" },
        { id: "10-B", name: "Grade 10 - B", adviser: "Unassigned" },
        { id: "10-C", name: "Grade 10 - C", adviser: "Unassigned" },
    ],
};

export const shsSections = {
    "11": [
        { id: "11-A", name: "Grade 11 - A", adviser: "Unassigned" },
        { id: "11-B", name: "Grade 11 - B", adviser: "Unassigned" },
        { id: "11-C", name: "Grade 11 - C", adviser: "Unassigned" },
    ],

    "12": [
        { id: "12-A", name: "Grade 12 - A", adviser: "Unassigned" },
        { id: "12-B", name: "Grade 12 - B", adviser: "Unassigned" },
        { id: "12-C", name: "Grade 12 - C", adviser: "Unassigned" },
    ],
};



// ==========================================
// JUNIOR HIGH SCHOOL WEEKLY SCHEDULE
// DepEd MATATAG - Option B scheduling model
// ==========================================

// School-level scheduling configuration.
// Change periodDuration to 50, 55, or 60.
export const jhsScheduleConfig = {
    periodDuration: 50, // Change to 50, 55, or 60
    schoolStartTime: "7:30 AM",
    breaks: {
        2: 30,
        4: 30,
    },
};

// Weekly timetable template.
// null means that the section has no class in that period.
const jhsWeeklyTemplate = {
    Monday: [
        "English",
        "Mathematics",
        "Science",
        "GMRC and Values Education",
        "Filipino",
        "Araling Panlipunan",
        "MAPEH",
        "Technology and Livelihood Education",
    ],

    Tuesday: [
        "English",
        "Mathematics",
        "Science",
        "GMRC and Values Education",
        "Filipino",
        "Araling Panlipunan",
        "MAPEH",
        "Technology and Livelihood Education",
    ],

    Wednesday: [
        "English",
        "Mathematics",
        "Science",
        "GMRC and Values Education",
        "Filipino",
        "Araling Panlipunan",
        "Technology and Livelihood Education",
        null,
    ],

    Thursday: [
        "English",
        "Mathematics",
        "Science",
        "GMRC and Values Education",
        "Filipino",
        "MAPEH",
        "Technology and Livelihood Education",
        null,
    ],

    Friday: [
        "English",
        "Mathematics",
        "Science",
        "GMRC and Values Education",
        "Araling Panlipunan",
        "MAPEH",
        "Homeroom Guidance Program (HGP)",
        null,
    ],
};

const formatTime = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
};

const parseTime = (timeString) => {
    const [time, meridiem] = timeString.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (meridiem === "PM" && hours !== 12) {
        hours += 12;
    }

    if (meridiem === "AM" && hours === 12) {
        hours = 0;
    }

    return hours * 60 + minutes;
};

// Creates the actual start and end time for each period.
const generateJhsTimeSlots = (config = jhsScheduleConfig) => {
    const allowedDurations = [50, 55, 60];

    const duration = allowedDurations.includes(config.periodDuration)
        ? config.periodDuration
        : 60;

    let currentTime = parseTime(config.schoolStartTime);

    return Array.from({ length: 8 }, (_, index) => {
        const period = index + 1;

        const startTime = currentTime;
        const endTime = startTime + duration;

        currentTime = endTime;

        const slot = {
            period,
            startTime: formatTime(startTime),
            endTime: formatTime(endTime),
            time: `${formatTime(startTime)} - ${formatTime(endTime)}`,
            duration,
        };

        // Insert breaks after the configured periods.
        const breakDuration = config.breaks?.[period] || 0;

        currentTime += breakDuration;

        return slot;
    });
};

// Generates all 37 weekly sessions for one grade level.
export const getJhsSubjects = (
    gradeLevel,
    config = jhsScheduleConfig
) => {
    if (!["7", "8", "9", "10"].includes(String(gradeLevel))) {
        return [];
    }

    const timeSlots = generateJhsTimeSlots(config);
    const schedule = [];

    Object.entries(jhsWeeklyTemplate).forEach(([day, subjects]) => {
        subjects.forEach((subject, index) => {
            if (!subject) return;

            const slot = timeSlots[index];

            schedule.push({
                id: `${gradeLevel}-${day}-${slot.period}`,
                subject,
                name: subject,
                teacher: "Unassigned",
                day,
                period: slot.period,
                time: slot.time,
                startTime: slot.startTime,
                endTime: slot.endTime,
                duration: slot.duration,
            });
        });
    });

    return schedule;
};
