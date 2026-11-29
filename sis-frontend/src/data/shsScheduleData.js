
import { shsCoreSubjects } from "./shsEnrollmentData";

export const shsScheduleConfig = {
    schoolDay: {
        startTime: "07:30",
        endTime: "16:30",
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    },

    // All times are in minutes from midnight.
    // Each teaching block can accommodate up to 150 minutes.
    dailyBlocks: [
        { start: "07:30", end: "10:00" },
        { start: "10:15", end: "12:45" },
        { start: "13:30", end: "16:00" },
    ],

    breaks: [
        { name: "Morning Recess", start: "10:00", end: "10:15" },
        { name: "Lunch Break", start: "12:45", end: "13:30" },
        { name: "End-of-day Buffer", start: "16:00", end: "16:30" },
    ],

    allowedBlockDurations: [60, 90, 120, 150],

    instructionalWeeks: 33.6,

    maximumWeeklyMinutes: 40 * 60,
    maximumDailyTeachingMinutes: 6 * 60,

    homeroom: {
        subject: "Homeroom Guidance",
        weeklyMinutes: 60,
    },

    // Annual subject-hour defaults.
    // These can be overridden per subject when official allocations
    // are available.
    subjectHours: {
        "Effective Communication": 80,
        "Mabisang Komunikasyon": 80,
        "General Mathematics": 160,
        "General Science": 160,
        "Life and Career Skills": 160,
        "Pag-aaral ng Kasaysayan at Lipunang Pilipino": 160,
    },

    defaultElectiveAnnualHours: 80,

    // Subjects with different allocations can be configured here.
    electiveHours: {},
};

export const getShsCoreSubjectHours = (subject) => {
    return shsScheduleConfig.subjectHours[subject] ?? 160;
};

export const getShsElectiveHours = (subject) => {
    return (
        shsScheduleConfig.electiveHours[subject] ??
        shsScheduleConfig.defaultElectiveAnnualHours
    );
};
