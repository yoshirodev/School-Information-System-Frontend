
import {
    shsScheduleConfig,
    getShsCoreSubjectHours,
    getShsElectiveHours,
} from "../data/shsScheduleData";

const DAYS = shsScheduleConfig.schoolDay.days;

const toMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

const toTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

const roundToThirty = (minutes) => Math.ceil(minutes / 30) * 30;

const getWeeklyMinutes = (annualHours) => {
    return roundToThirty(
        (annualHours * 60) / shsScheduleConfig.instructionalWeeks
    );
};

const createSessions = (weeklyMinutes) => {
    const durations = [...shsScheduleConfig.allowedBlockDurations]
        .sort((a, b) => b - a);

    const sessions = [];
    let remaining = weeklyMinutes;

    while (remaining >= 30) {
        const duration = durations.find(
            (block) => block <= remaining
        );

        if (duration) {
            sessions.push(duration);
            remaining -= duration;
        } else {
            sessions.push(remaining);
            remaining = 0;
        }
    }

    return sessions;
};

const createSubjectTasks = (gradeLevel, selectedElectives) => {
    const tasks = [];

    // Grade 11 receives core subjects.
    // Grade 12 receives electives only.
    if (String(gradeLevel) === "11") {
        Object.entries(shsScheduleConfig.subjectHours).forEach(
            ([subject, annualHours]) => {
                const weeklyMinutes = getWeeklyMinutes(annualHours);

                createSessions(weeklyMinutes).forEach((duration) => {
                    tasks.push({
                        subject,
                        type: "Core Subject",
                        duration,
                    });
                });
            }
        );
    }

    selectedElectives.forEach((elective) => {
        const subject = elective.subject;
        const annualHours = getShsElectiveHours(subject);
        const weeklyMinutes = getWeeklyMinutes(annualHours);

        createSessions(weeklyMinutes).forEach((duration) => {
            tasks.push({
                subject,
                type: "Elective",
                clusterId: elective.clusterId,
                duration,
            });
        });
    });

    return tasks;
};

const createAvailableSlots = () => {
    const slots = [];

    DAYS.forEach((day) => {
        shsScheduleConfig.dailyBlocks.forEach((block, blockIndex) => {
            const start = toMinutes(block.start);
            const end = toMinutes(block.end);

            slots.push({
                day,
                blockIndex,
                start,
                end,
                occupied: [],
            });
        });
    });

    return slots;
};

const findAvailableTime = (slot, duration) => {
    const interval = 30;

    for (
        let start = slot.start;
        start + duration <= slot.end;
        start += interval
    ) {
        const end = start + duration;

        const overlaps = slot.occupied.some(
            (item) => start < item.end && end > item.start
        );

        if (!overlaps) {
            return { start, end };
        }
    }

    return null;
};

export const generateShsSchedule = ({
    gradeLevel,
    selectedElectives = [],
}) => {
    const tasks = createSubjectTasks(
        gradeLevel,
        selectedElectives
    );

    // Homeroom is included in the student's weekly load.
    tasks.push({
        subject: shsScheduleConfig.homeroom.subject,
        type: "Homeroom",
        duration: shsScheduleConfig.homeroom.weeklyMinutes,
    });

    const weeklyMinutes = tasks.reduce(
        (total, task) => total + task.duration,
        0
    );

    if (weeklyMinutes > shsScheduleConfig.maximumWeeklyMinutes) {
        return {
            success: false,
            message: "The generated schedule exceeds the 40-hour weekly limit.",
            schedule: [],
            weeklyMinutes,
        };
    }

    const slots = createAvailableSlots();

    // Place longer sessions first.
    tasks.sort((a, b) => b.duration - a.duration);

    const schedule = [];

    for (const task of tasks) {
        // Prefer the day with the least scheduled instructional time.
        const availableSlots = [...slots].sort((a, b) => {
            const loadA = schedule
                .filter((item) => item.day === a.day)
                .reduce((sum, item) => sum + item.duration, 0);

            const loadB = schedule
                .filter((item) => item.day === b.day)
                .reduce((sum, item) => sum + item.duration, 0);

            return loadA - loadB;
        });

        let placed = false;

        for (const slot of availableSlots) {
            const alreadyScheduledToday = schedule.some(
                (item) =>
                    item.day === slot.day &&
                    item.subject === task.subject
            );

            if (alreadyScheduledToday) continue;

            const time = findAvailableTime(slot, task.duration);

            if (!time) continue;

            const dailyMinutes = schedule
                .filter((item) => item.day === slot.day)
                .reduce((sum, item) => sum + item.duration, 0);

            if (
                dailyMinutes + task.duration >
                8 * 60
            ) {
                continue;
            }

            const entry = {
                day: slot.day,
                subject: task.subject,
                type: task.type,
                clusterId: task.clusterId ?? null,
                startTime: toTime(time.start),
                endTime: toTime(time.end),
                duration: task.duration,
                teacher: "To be assigned",
                room: "To be assigned",
            };

            slot.occupied.push({
                start: time.start,
                end: time.end,
            });

            schedule.push(entry);
            placed = true;
            break;
        }

        if (!placed) {
            return {
                success: false,
                message: `Unable to schedule ${task.subject}. There are not enough available time blocks.`,
                schedule: [],
                weeklyMinutes,
            };
        }
    }

    schedule.sort((a, b) => {
        const dayDifference =
            DAYS.indexOf(a.day) - DAYS.indexOf(b.day);

        return dayDifference ||
            toMinutes(a.startTime) - toMinutes(b.startTime);
    });

    return {
        success: true,
        message: "Weekly schedule generated successfully.",
        schedule,
        weeklyMinutes,
        weeklyHours: weeklyMinutes / 60,
    };
};
