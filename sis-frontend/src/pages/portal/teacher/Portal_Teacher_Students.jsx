import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Eye,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import TeacherNavbar from "../../../components/TeacherNavbar";
import "../../../styles/Portal_Teacher_Students.css";

const initialStudents = [
  { id: 1, name: "Rafael Pimpolio", lrn: "113009070080", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 2, name: "John Michael Santos", lrn: "113009070081", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 3, name: "Angela Cruz", lrn: "113009070082", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 4, name: "Mark Joseph Reyes", lrn: "113009070083", grade: "Grade 9", section: "Brimstone" },
  { id: 5, name: "Sofia Garcia", lrn: "113009070084", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 6, name: "Daniel Mendoza", lrn: "113009070085", grade: "Grade 9", section: "Brimstone" },
  { id: 7, name: "Maria Lopez", lrn: "113009070086", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 8, name: "Gabriel Torres", lrn: "113009070087", grade: "Grade 9", section: "Bayani Agbayani" },
  { id: 9, name: "Isabella Flores", lrn: "113009070088", grade: "Grade 9", section: "Brimstone" },
  { id: 10, name: "Nathaniel Ramos", lrn: "113009070089", grade: "Grade 9", section: "Bayani Agbayani" },
];

// DEPED TRANSMUTATION TABLE
const transmutationTable = [
  { minimum: 99.5, grade: 100 },
  { minimum: 97.5, grade: 99 },
  { minimum: 96, grade: 98 },
  { minimum: 95, grade: 97 },
  { minimum: 94, grade: 96 },
  { minimum: 93, grade: 95 },
  { minimum: 92, grade: 94 },
  { minimum: 91, grade: 93 },
  { minimum: 90, grade: 92 },
  { minimum: 89, grade: 91 },
  { minimum: 88, grade: 90 },
  { minimum: 87, grade: 89 },
  { minimum: 86, grade: 88 },
  { minimum: 85, grade: 87 },
  { minimum: 84, grade: 86 },
  { minimum: 83, grade: 85 },
  { minimum: 82, grade: 84 },
  { minimum: 81, grade: 83 },
  { minimum: 80, grade: 82 },
  { minimum: 79, grade: 81 },
  { minimum: 78, grade: 80 },
  { minimum: 77, grade: 79 },
  { minimum: 76, grade: 78 },
  { minimum: 75, grade: 77 },
  { minimum: 73, grade: 76 },
  { minimum: 70, grade: 75 },
  { minimum: 68, grade: 74 },
  { minimum: 66, grade: 73 },
  { minimum: 64, grade: 72 },
  { minimum: 62, grade: 71 },
  { minimum: 60, grade: 70 },
  { minimum: 58, grade: 69 },
  { minimum: 56, grade: 68 },
  { minimum: 54, grade: 67 },
  { minimum: 52, grade: 66 },
  { minimum: 50, grade: 65 },
  { minimum: 48, grade: 64 },
  { minimum: 46, grade: 63 },
  { minimum: 43, grade: 62 },
  { minimum: 40, grade: 61 },
  { minimum: 25, grade: 60 },
];

// CONVERT INITIAL GRADE TO TRANSMUTED GRADE
const getTransmutedGrade = (initialGrade) => {
  const grade = Number(initialGrade);

  if (!Number.isFinite(grade)) return 60;

  const normalizedGrade = Math.min(100, Math.max(0, grade));

  const result = transmutationTable.find(
    (item) => normalizedGrade >= item.minimum
  );

  return result ? result.grade : 60;
};

const isValidActivity = (activity) => {
  const earned = Number(activity.pointsEarned);
  const possible = Number(activity.totalPoints);

  return (
    activity.pointsEarned !== "" &&
    activity.totalPoints !== "" &&
    Number.isFinite(earned) &&
    Number.isFinite(possible) &&
    earned >= 0 &&
    possible > 0 &&
    earned <= possible
  );
};


const createInitialGradingActivities = () => ({
  "Written Grade": [
    { id: 1, name: "Quiz 1", date: "2026-08-01", pointsEarned: 18, totalPoints: 20 },
    { id: 2, name: "Quiz 2", date: "2026-08-05", pointsEarned: 25, totalPoints: 30 },
    { id: 3, name: "Quiz 3", date: "2026-08-10", pointsEarned: 45, totalPoints: 50 },
    { id: 4, name: "Quiz 4", date: "2026-08-15", pointsEarned: 40, totalPoints: 50 },
  ],

  "Test and Exam": [
    { id: 1, name: "Summative 1", date: "2026-08-12", pointsEarned: 44, totalPoints: 50 },
    { id: 2, name: "Summative 2", date: "2026-08-20", pointsEarned: 39, totalPoints: 50 },
    { id: 3, name: "Term Examination", date: "2026-09-01", pointsEarned: 0, totalPoints: 100 },
  ],

  "Performance Task": [
    { id: 1, name: "Activity 1", date: "2026-08-03", pointsEarned: 45, totalPoints: 50 },
    { id: 2, name: "Activity 2", date: "2026-08-08", pointsEarned: 42, totalPoints: 50 },
    { id: 3, name: "Activity 3", date: "2026-08-15", pointsEarned: 44, totalPoints: 50 },
    { id: 4, name: "Activity 4", date: "2026-08-22", pointsEarned: 46, totalPoints: 50 },
  ],
});


export default function Portal_Teacher_Students({
  students = initialStudents,
  onLogout,
  onRefresh,
}) {
  
  const [activePage, setActivePage] = useState(4);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentList] = useState(students);

  const [search, setSearch] = useState("");
  const [selectedSection, setSelectedSection] = useState("All Section");
  const [selectedGrade, setSelectedGrade] = useState("All Grades");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewStudent, setViewStudent] = useState(null);

  const [gradeSearch, setGradeSearch] = useState("");
  const [gradeSection, setGradeSection] = useState("All Sections");
  const [gradeLevel, setGradeLevel] = useState("All Grades");

  const [activeGradeCategory, setActiveGradeCategory] = useState("Written Grade");
  const [isEditingGrades, setIsEditingGrades] = useState(false);

  const [selectedTerm, setSelectedTerm] = useState(null);

  // Activity records for each grading category
  const [gradesByStudent, setGradesByStudent] = useState(() => {
    const savedGrades = localStorage.getItem("teacherStudentGrades");

    if (savedGrades) {
      try {
        return JSON.parse(savedGrades);
      } catch (error) {
        console.error("Failed to load saved grades:", error);
      }
    }

    return Object.fromEntries(
      students.map((student) => [
        student.id,
        {
          1: createInitialGradingActivities(),
          2: createInitialGradingActivities(),
          3: createInitialGradingActivities(),
        },
      ])
    );
  });

  // Temporary snapshot for Undo
  const [savedGradingActivities, setSavedGradingActivities] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      "teacherStudentGrades",
      JSON.stringify(gradesByStudent)
    );
  }, [gradesByStudent]);

  const gradingWeights = {
    "Written Grade": 0.20,
    "Test and Exam": 0.30,
    "Performance Task": 0.50,
  };


// CALCULATE GRADES FOR A SPECIFIC TERM
const getTermGradeData = (termId) => {
  const termActivities =
    gradesByStudent[selectedStudent?.id]?.[termId];

  if (!termActivities) return null;

  const getCategoryData = (category) => {
    const activities = termActivities[category] || [];

    const earned = activities.reduce(
      (total, activity) =>
        total + Number(activity.pointsEarned || 0),
      0
    );

    const possible = activities.reduce(
      (total, activity) =>
        total + Number(activity.totalPoints || 0),
      0
    );

    const percentage =
      possible > 0 ? (earned / possible) * 100 : 0;

    return {
      activities,
      earned,
      possible,
      percentage,
      weightedScore: percentage * gradingWeights[category],
    };
  };

  const written = getCategoryData("Written Grade");
  const test = getCategoryData("Test and Exam");
  const performance = getCategoryData("Performance Task");

  // INITIAL RAW GRADE
  const rawGrade =
    written.weightedScore +
    test.weightedScore +
    performance.weightedScore;

  // CHECK WHETHER ALL CATEGORIES HAVE ACTIVITIES

  const isComplete = [
    written,
    test,
    performance,
  ].every(
    (category) =>
      category.activities.length > 0 &&
      category.activities.every(isValidActivity) &&
      category.possible > 0
  );


  // TRANSMUTED TERM GRADE
  const transmutedGrade = isComplete
    ? getTransmutedGrade(rawGrade)
    : null;

  return {
      id: termId,
      title: `Term ${termId} Grade`,
      rawGrade,
      grade: transmutedGrade,
      isComplete,

      writtenWorks: "20%",
      writtenScore: `${written.activities.length} Activities | ${written.earned}/${written.possible} Points`,

      testExam: "30%",
      testActivities: test.activities,

      performance: "50%",
      performanceScore: `${performance.activities.length} Activities | ${performance.earned}/${performance.possible} Points`,
    };
  };

  // GENERATE ALL THREE TERM GRADES
  const termGrades = selectedStudent
    ? [1, 2, 3].map(getTermGradeData).filter(Boolean)
    : [];


  // FINAL GRADE CALCULATION
  const completedTerms = termGrades.filter(
    (term) => term.isComplete && term.grade !== null
  );

  const isFinalGradeComplete = completedTerms.length === 3;

  const finalGrade = isFinalGradeComplete
    ? Number(
        (
          completedTerms.reduce(
            (total, term) => total + term.grade,
            0
          ) / 3
        ).toFixed(2)
      )
    : null;

  const finalRemark =
    finalGrade === null
      ? "INCOMPLETE"
      : finalGrade >= 75
        ? "PASSED"
        : "FAILED";

  const studentsPerPage = 10;


  // GRADING CALCULATIONS
  
  const gradingActivities =
    gradesByStudent[selectedStudent?.id]?.[selectedTerm?.id] ||
    createInitialGradingActivities();

  const currentActivities =
    gradingActivities[activeGradeCategory] || [];


  // Calculate percentage score for each category
  const getCategoryPercentage = (category) => {
    const activities = gradingActivities[category] || [];

    const earned = activities.reduce(
      (total, activity) => total + Number(activity.pointsEarned || 0),
      0
    );

    const possible = activities.reduce(
      (total, activity) => total + Number(activity.totalPoints || 0),
      0
    );

    return possible > 0 ? (earned / possible) * 100 : 0;
  };

  // Calculate weighted score for each category
  const getWeightedScore = (category) => {
    return getCategoryPercentage(category) * gradingWeights[category];
  };

  // Calculate Initial Raw Grade
  const rawInitialGrade = Object.keys(gradingWeights).reduce(
    (total, category) => total + getWeightedScore(category),
    0
  );

  // Convert Initial Grade into Transmuted Grade
  const transmutedGrade = getTransmutedGrade(rawInitialGrade);


  const updateActivity = (id, field, value) => {
    setGradesByStudent((previous) => {
      const studentGrades = previous[selectedStudent.id];
      const termActivities = studentGrades[selectedTerm.id];
      const activities = termActivities[activeGradeCategory];

      const currentActivity = activities.find(
        (activity) => activity.id === id
      );

      if (!currentActivity) return previous;

      // Allow temporary empty input while editing
      const numericValue = value === "" ? "" : Number(value);

      if (field === "pointsEarned" && value !== "") {
        if (
          !Number.isFinite(numericValue) ||
          numericValue < 0 ||
          numericValue > Number(currentActivity.totalPoints)
        ) {
          return previous;
        }
      }

      if (field === "totalPoints" && value !== "") {
        if (
          !Number.isFinite(numericValue) ||
          numericValue <= 0 ||
          numericValue < Number(currentActivity.pointsEarned)
        ) {
          return previous;
        }
      }

      return {
        ...previous,
        [selectedStudent.id]: {
          ...studentGrades,
          [selectedTerm.id]: {
            ...termActivities,
            [activeGradeCategory]: activities.map((activity) =>
              activity.id === id
                ? {
                    ...activity,
                    [field]:
                      field === "pointsEarned" ||
                      field === "totalPoints"
                        ? numericValue
                        : value,
                  }
                : activity
            ),
          },
        },
      };
    });
  };


  const addActivity = () => {
    setGradesByStudent((previous) => ({
      ...previous,
      [selectedStudent.id]: {
        ...previous[selectedStudent.id],
        [selectedTerm.id]: {
          ...previous[selectedStudent.id][selectedTerm.id],
          [activeGradeCategory]: [
            ...previous[selectedStudent.id][selectedTerm.id][activeGradeCategory],
            {
              id: Date.now(),
              name: "New Activity",
              date: new Date().toISOString().split("T")[0],
              pointsEarned: 0,
              totalPoints: 100,
            },
          ],
        },
      },
    }));
  };

  const removeActivity = (id) => {
    setGradesByStudent((previous) => ({
      ...previous,
      [selectedStudent.id]: {
        ...previous[selectedStudent.id],
        [selectedTerm.id]: {
          ...previous[selectedStudent.id][selectedTerm.id],
          [activeGradeCategory]: previous[selectedStudent.id][selectedTerm.id][activeGradeCategory].filter(
            (activity) => activity.id !== id
          ),
        },
      },
    }));
  };


  const handleSaveGrades = () => {
    setSavedGradingActivities(
      structuredClone(gradingActivities)
    );

    localStorage.setItem(
      "teacherStudentGrades",
      JSON.stringify(gradesByStudent)
    );

    setIsEditingGrades(false);
  };

  const handleUndoGrades = () => {
    if (savedGradingActivities) {
      setGradesByStudent((previous) => ({
        ...previous,
        [selectedStudent.id]: {
          ...previous[selectedStudent.id],
          [selectedTerm.id]: structuredClone(savedGradingActivities),
        },
      }));
    }

    setIsEditingGrades(false);
  };


  const sections = useMemo(
    () => [...new Set(studentList.map((student) => student.section))],
    [studentList]
  );

  const grades = useMemo(
    () => [...new Set(studentList.map((student) => student.grade))],
    [studentList]
  );

  const filteredStudents = useMemo(() => {
    return studentList.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.lrn.includes(search);

      const matchesSection =
        selectedSection === "All Section" ||
        student.section === selectedSection;

      const matchesGrade =
        selectedGrade === "All Grades" ||
        student.grade === selectedGrade;

      return matchesSearch && matchesSection && matchesGrade;
    });
  }, [studentList, search, selectedSection, selectedGrade]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / studentsPerPage)
  );

  const startIndex = (currentPage - 1) * studentsPerPage;

  const displayedStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleRefresh = () => {
    setSearch("");
    setSelectedSection("All Section");
    setSelectedGrade("All Grades");
    setCurrentPage(1);
    setViewStudent(null);
    onRefresh?.();
  };

  const openGradingSystem = (student) => {
    setSelectedStudent(student);
    setActivePage(5);
    setViewStudent(null);
  };

  const listHeading =
    selectedGrade !== "All Grades" && selectedSection !== "All Section"
      ? `STUDENT LIST - ${selectedGrade} - ${selectedSection}`
      : selectedGrade !== "All Grades"
        ? `STUDENT LIST - ${selectedGrade}`
        : selectedSection !== "All Section"
          ? `STUDENT LIST - ${selectedSection}`
          : "STUDENT LIST";

  const eligibleStudents = studentList.filter((student) => {
    const matchesSection =
      gradeSection === "All Sections" ||
      student.section === gradeSection;

    const matchesGrade =
      gradeLevel === "All Grades" ||
      student.grade === gradeLevel;

    return matchesSection && matchesGrade;
  });

  const handleNextStudent = () => {
    if (!eligibleStudents.length) return;

    const currentIndex = eligibleStudents.findIndex(
      (student) => student.id === selectedStudent?.id
    );

    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + 1) % eligibleStudents.length;

    setSelectedStudent(eligibleStudents[nextIndex]);
  };

  const handlePreviousStudent = () => {
    if (!eligibleStudents.length) return;

    const currentIndex = eligibleStudents.findIndex(
      (student) => student.id === selectedStudent?.id
    );

    const previousIndex =
      currentIndex === -1
        ? eligibleStudents.length - 1
        : (currentIndex - 1 + eligibleStudents.length) %
          eligibleStudents.length;

    setSelectedStudent(eligibleStudents[previousIndex]);
  };

  const handleGradeSearch = () => {
    const match = studentList.find((student) => {
      const matchesName = student.name
        .toLowerCase()
        .includes(gradeSearch.toLowerCase());

      const matchesSection =
        gradeSection === "All Sections" ||
        student.section === gradeSection;

      const matchesGrade =
        gradeLevel === "All Grades" ||
        student.grade === gradeLevel;

      return matchesName && matchesSection && matchesGrade;
    });

    if (match) setSelectedStudent(match);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white">
      <TeacherNavbar activePage="students" onLogout={onLogout} />

      <main id="main-content" className="ml-0 min-h-screen w-full px-3 py-5 sm:px-5 md:ml-[250px] md:w-[calc(100%-250px)] md:px-6 md:py-7 lg:px-8 xl:px-10">

        {/* STUDENTS PAGE */}
        {activePage === 4 && (
          <div className="mx-auto w-full max-w-[1450px]">

            <header className="mb-6">
              <h1 className="text-2xl font-bold leading-tight text-black sm:text-3xl">
                Grading System
              </h1>
              <p className="mt-1 text-sm text-gray-500 sm:text-base">
                School Year 2026-2027
              </p>
            </header>

            <section className="w-full rounded-xl border border-[#2B75D8] bg-white p-3 shadow-sm sm:p-5 lg:p-6">

              {/* FILTER TOOLBAR */}
              <div className="mb-6 grid grid-cols-1 gap-3 rounded-lg border border-[#2B75D8] bg-white p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_minmax(150px,190px)_minmax(150px,190px)_130px] lg:p-4">

                <div className="flex h-11 min-w-0 items-center gap-3 rounded-full border border-[#0C4DA4] bg-[#F1F5FC] px-4 sm:h-12">
                  <Search size={19} className="shrink-0 text-[#0C4DA4]" />
                  <input
                    type="text"
                    placeholder="Search student name or LRN"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#0C4DA4] outline-none placeholder:text-[#0C4DA4]"
                  />
                </div>

                <select
                  value={selectedSection}
                  onChange={(event) => {
                    setSelectedSection(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-11 w-full min-w-0 cursor-pointer rounded-full border border-[#0C4DA4] bg-white px-4 text-sm text-[#0C4DA4] outline-none sm:h-12"
                >
                  <option value="All Section">All Sections</option>
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedGrade}
                  onChange={(event) => {
                    setSelectedGrade(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-11 w-full min-w-0 cursor-pointer rounded-full border border-[#0C4DA4] bg-white px-4 text-sm text-[#0C4DA4] outline-none sm:h-12"
                >
                  <option value="All Grades">All Grade Levels</option>
                  {grades.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2B75D8] px-4 text-sm font-medium text-white transition hover:bg-[#0C4DA4] sm:h-12"
                >
                  <RefreshCw size={17} />
                  Refresh
                </button>
              </div>

              {/* LIST TITLE */}
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h2 className="break-words text-base font-bold text-[#2B75D8] sm:text-lg lg:text-xl">
                  {listHeading}
                </h2>

                <p className="text-sm font-semibold text-[#2B75D8] sm:text-base">
                  Subject: Math
                </p>
              </div>

              {/* STUDENT TABLE */}
              <div className="w-full overflow-x-auto rounded-lg border border-[#2B75D8]">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#2B75D8] text-white">
                      <th className="w-[7%] px-4 py-4 text-sm font-semibold">#</th>
                      <th className="w-[24%] px-4 py-4 text-sm font-semibold">Student Name</th>
                      <th className="w-[19%] px-4 py-4 text-sm font-semibold">LRN</th>
                      <th className="w-[26%] px-4 py-4 text-sm font-semibold">Grade &amp; Section</th>
                      <th className="w-[24%] px-4 py-4 text-center text-sm font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="bg-[#2B75D8] text-white">
                    {displayedStudents.length > 0 ? (
                      displayedStudents.map((student, index) => (
                        <tr
                          key={student.id}
                          className="border-t border-[#4C8DE0] transition hover:bg-[#2369C3]"
                        >
                          <td className="px-4 py-3.5 text-sm font-semibold">
                            {startIndex + index + 1}
                          </td>

                          <td className="px-4 py-3.5 text-sm font-semibold">
                            {student.name}
                          </td>

                          <td className="px-4 py-3.5 text-sm font-semibold">
                            {student.lrn}
                          </td>

                          <td className="px-4 py-3.5 text-sm">
                            {student.grade} - {student.section}
                          </td>

                          <td className="px-3 py-2.5">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setViewStudent(student)}
                                className="flex h-9 min-w-[85px] items-center justify-center gap-2 rounded-full border border-[#0C4DA4] bg-white px-3 text-sm text-[#0C4DA4] transition hover:bg-[#EAF2FF]"
                              >
                                <Eye size={16} />
                                View
                              </button>

                              <button
                                type="button"
                                onClick={() => openGradingSystem(student)}
                                className="flex h-9 min-w-[85px] items-center justify-center gap-2 rounded-full border border-[#0C4DA4] bg-white px-3 text-sm text-[#0C4DA4] transition hover:bg-[#EAF2FF]"
                              >
                                <Pencil size={15} />
                                Grade
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-5 py-12 text-center text-sm text-white">
                          No students found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* TABLE FOOTER */}
              <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <span className="text-sm text-gray-700">
                  Showing{" "}
                  {filteredStudents.length === 0 ? 0 : startIndex + 1}-
                  {Math.min(startIndex + studentsPerPage, filteredStudents.length)}{" "}
                  out of {filteredStudents.length} Students
                </span>

                <div className="flex items-center justify-end gap-4">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0C4DA4] text-[#0C4DA4] transition hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="text-sm font-medium text-[#0C4DA4]">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0C4DA4] text-[#0C4DA4] transition hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* GRADES PAGE */}
        {activePage === 5 && selectedStudent && (
          <div className="mx-auto w-full max-w-[1450px]">

            <header className="mb-6">
              <h1 className="text-2xl font-bold leading-tight text-black sm:text-3xl">
                Grading System
              </h1>
              <p className="mt-1 text-sm text-gray-500 sm:text-base">
                School Year 2026-2027
              </p>
            </header>

            <section className="w-full rounded-xl border border-[#2B75D8] bg-white p-3 shadow-sm sm:p-5 lg:p-6">

              {/* TOOLBAR */}
              <div className="mb-5 flex flex-col gap-3 rounded-lg border border-[#2B75D8] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">

                <div className="flex h-11 w-full min-w-0 items-center gap-2 rounded-full border border-[#0C4DA4] bg-[#F1F5FC] px-4 sm:max-w-[320px]">
                  <Search size={18} className="shrink-0 text-[#0C4DA4]" />
                  <input
                    type="text"
                    placeholder="Search student name"
                    value={gradeSearch}
                    onChange={(event) => setGradeSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") handleGradeSearch();
                    }}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#0C4DA4] outline-none placeholder:text-[#0C4DA4]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-3">
                  <select
                    value={gradeSection}
                    onChange={(event) => setGradeSection(event.target.value)}
                    className="h-11 w-full min-w-0 cursor-pointer rounded-full border border-[#0C4DA4] bg-white px-4 text-sm text-[#0C4DA4] outline-none sm:w-auto sm:min-w-[150px]"
                  >
                    <option value="All Sections">All Sections</option>
                    {sections.map((section) => (
                      <option key={section} value={section}>
                        {section}
                      </option>
                    ))}
                  </select>

                  <select
                    value={gradeLevel}
                    onChange={(event) => setGradeLevel(event.target.value)}
                    className="h-11 w-full min-w-0 cursor-pointer rounded-full border border-[#0C4DA4] bg-white px-4 text-sm text-[#0C4DA4] outline-none sm:w-auto sm:min-w-[150px]"
                  >
                    <option value="All Grades">All Grades</option>
                    {grades.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </div>
              </div>


              {/* STUDENT INFORMATION HEADER */}
              <div className="grid grid-cols-1 gap-3 border-b border-[#2B75D8] pb-4 sm:grid-cols-2 lg:grid-cols-[auto_1.3fr_1fr_1.5fr_1fr_auto] lg:items-center lg:gap-0">

                {/* PREVIOUS STUDENT */}
                <div className="flex items-center justify-start px-2 lg:justify-center">
                  <button
                    type="button"
                    title="Previous student"
                    onClick={handlePreviousStudent}
                    disabled={eligibleStudents.length <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF2FF] text-[#0C4DA4] transition hover:bg-[#2B75D8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={23} />
                  </button>
                </div>

                {/* STUDENT NAME */}
                <div className="min-w-0 border-b border-gray-200 px-3 py-2 lg:border-b-0 lg:border-r lg:border-[#2B75D8] lg:px-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Student Name
                  </p>
                  <p className="break-words text-sm font-semibold text-black">
                    {selectedStudent.name}
                  </p>
                </div>

                {/* LRN */}
                <div className="min-w-0 border-b border-gray-200 px-3 py-2 lg:border-b-0 lg:border-r lg:border-[#2B75D8] lg:px-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    LRN
                  </p>
                  <p className="break-all text-sm font-semibold text-black">
                    {selectedStudent.lrn}
                  </p>
                </div>

                {/* GRADE AND SECTION */}
                <div className="min-w-0 border-b border-gray-200 px-3 py-2 lg:border-b-0 lg:border-r lg:border-[#2B75D8] lg:px-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Grade and Section
                  </p>
                  <p className="break-words text-sm font-semibold text-black">
                    {selectedStudent.grade.replace("Grade ", "")} - {selectedStudent.section}
                  </p>
                </div>

                {/* ADVISER */}
                <div className="min-w-0 px-3 py-2 lg:px-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Adviser
                  </p>
                  <p className="break-words text-sm font-semibold text-black">
                    {selectedStudent.adviser || "Jose Manalo"}
                  </p>
                </div>

                {/* NEXT STUDENT */}
                <div className="flex items-center justify-end px-2 lg:justify-center">
                  <button
                    type="button"
                    title="Next student"
                    onClick={handleNextStudent}
                    disabled={eligibleStudents.length <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF2FF] text-[#0C4DA4] transition hover:bg-[#2B75D8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={23} />
                  </button>
                </div>

              </div>


              {/* GRADE CARDS */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {/* TERM CARDS */}
                {termGrades.map((term) => (
                  <div
                    key={term.id}
                    className="flex min-w-0 flex-col rounded-xl bg-[#2B75D8] p-4 text-white shadow-sm"
                  >
                    <h3 className="text-center text-base font-semibold">
                      {term.title}
                    </h3>

                    <p className="mt-3 text-center text-4xl font-bold leading-tight">
                      {term.grade ?? "—"}
                    </p>

                    {!term.isComplete && (
                      <div className="mt-2 rounded-lg bg-white/15 px-3 py-2 text-center">
                        <p className="text-xs font-bold tracking-wide text-white">
                          INCOMPLETE
                        </p>
                        <p className="mt-1 text-[11px] text-white/80">
                          Check missing or invalid activity scores.
                        </p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTerm(term);
                        setActivePage(6);
                        setActiveGradeCategory("Written Grade");
                      }}
                      className="mx-auto mt-3 flex h-9 w-full max-w-[130px] items-center justify-center gap-2 rounded-full bg-white px-3 text-sm font-medium text-[#0C4DA4] transition hover:bg-[#EAF2FF]"
                    >
                      <Pencil size={15} />
                      Edit Grade
                    </button>

                    <div className="mt-5 border-t border-white/30 pt-4">
                      <p className="mb-4 text-center text-sm font-bold">
                        Grade Summary
                      </p>

                      <div className="space-y-4 text-sm leading-relaxed">
                        <div>
                          <p className="font-semibold">
                            Written Works - {term.writtenWorks}
                          </p>
                          <p className="mt-1 text-white/90">
                            {term.writtenScore}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold">
                            Test and Exam - {term.testExam}
                          </p>

                          {term.testActivities.map((activity) => (
                            <p key={activity.id} className="mt-1 text-white/90">
                              {activity.name} - {activity.pointsEarned}/{activity.totalPoints}
                            </p>
                          ))}

                          {term.testActivities.length === 0 && (
                            <p className="mt-1 text-white/80">
                              No activities recorded.
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="font-semibold">
                            Performance Task - {term.performance}
                          </p>
                          <p className="mt-1 text-white/90">
                            {term.performanceScore}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* FINAL GRADE CARD */}
                <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-[#2B75D8] text-white shadow-sm ">

                  <div className="p-4">
                    <h3 className="text-center text-base font-semibold">
                      Final Grade
                    </h3>

                    <p className="mt-3 text-center text-4xl font-bold">
                      {finalGrade !== null ? finalGrade.toFixed(2) : "—"}
                    </p>

                    <div className="mt-5 border-t border-white/30 pt-4">
                      <p className="mb-4 text-center text-sm font-bold">
                        Grade Summary
                      </p>

                      <div className="space-y-4 text-sm">
                        {termGrades.map((term) => (
                          <p key={term.id} className="flex justify-between gap-2">
                            <span>Term {term.id}</span>
                            <span className="font-semibold">
                              {term.grade ?? "Incomplete"}
                            </span>
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto border-t border-white/30 bg-white px-4 py-4 text-center">
                    <p className="text-xs font-bold tracking-wider text-[#2B75D8]">
                      REMARK
                    </p>
                      <p className="mt-1 text-xl font-bold text-[#2B75D8]">
                        {finalRemark}
                      </p>
                  </div>
                </div>
              </div>

              {/* BACK BUTTON */}
              <div className="mt-6 flex justify-start border-t border-gray-200 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setActivePage(4);
                  }}
                  className="flex h-11 min-w-[110px] items-center justify-center rounded-full bg-[#2B75D8] px-6 text-sm font-semibold text-white transition hover:bg-[#0C4DA4]"
                >
                  <ChevronLeft size={17} className="mr-1" />
                  Back
                </button>
              </div>
            </section>
          </div>
        )}


        {/* DETAILED GRADING PAGE */}
        {activePage === 6 && selectedStudent && selectedTerm && (
          <div className="mx-auto w-full max-w-[1450px]">

            {/* PAGE HEADER */}
            <header className="mb-6">
              <h1 className="text-2xl font-bold leading-tight text-black sm:text-3xl">
                {selectedTerm.title} - {activeGradeCategory}
              </h1>
              <p className="mt-1 text-sm text-gray-500 sm:text-base">
                School Year 2026-2027
              </p>
            </header>

            <section className="w-full rounded-xl border border-[#2B75D8] bg-white p-3 shadow-sm sm:p-5 lg:p-6">

              {/* STUDENT INFORMATION */}
              <div className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-[#2B75D8] p-4 sm:grid-cols-2 lg:grid-cols-4">

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Student Name
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                    {selectedStudent.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    LRN
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedStudent.lrn}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Grade and Section
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                    {selectedStudent.grade} - {selectedStudent.section}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Adviser
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedStudent.adviser || "Jose Manalo"}
                  </p>
                </div>

              </div>

              {/* CATEGORY TABS */}
              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {["Written Grade", "Test and Exam", "Performance Task"].map(
                  (category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveGradeCategory(category)}
                      className={`min-h-12 rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                        activeGradeCategory === category
                          ? "border-[#2B75D8] bg-[#2B75D8] text-white"
                          : "border-[#2B75D8] bg-white text-[#0C4DA4] hover:bg-[#EAF2FF]"
                      }`}
                    >
                      {category}
                    </button>
                  )
                )}
              </div>

              {/* GRADE SUMMARY */}
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl border border-[#2B75D8] p-5">
                  <p className="text-sm font-semibold text-gray-500">
                    Raw Initial Grade
                  </p>
                  <p className="mt-3 text-4xl font-bold text-[#0C4DA4]">
                    {rawInitialGrade.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#2B75D8] p-5 text-white">
                  <p className="text-sm font-semibold text-white/80">
                    Transmuted Grade
                  </p>
                  <p className="mt-3 text-4xl font-bold">
                    {transmutedGrade}
                  </p>
                </div>

              </div>

              {/* ACTIVITY HEADER */}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#0C4DA4]">
                    {activeGradeCategory} Activities
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage student assessment records
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addActivity}
                  disabled={!isEditingGrades}
                  className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#2B75D8] px-5 text-sm font-semibold text-white transition hover:bg-[#0C4DA4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="text-lg">+</span>
                  Add Activity
                </button>
              </div>

              {/* ACTIVITY TABLE */}
              <div className="w-full overflow-x-auto rounded-lg border border-[#2B75D8]">
                <table className="w-full min-w-[650px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#2B75D8] text-white">
                      <th className="px-4 py-4 text-sm font-semibold">#</th>
                      <th className="px-4 py-4 text-sm font-semibold">Activity Name</th>
                      <th className="px-4 py-4 text-sm font-semibold">Date</th>
                      <th className="px-4 py-4 text-center text-sm font-semibold">Points Earned</th>
                      <th className="px-4 py-4 text-center text-sm font-semibold">Total Points</th>
                      <th className="px-4 py-4 text-center text-sm font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200 bg-white">
                    {currentActivities.length > 0 ? (
                      currentActivities.map((activity, index) => (
                        <tr key={activity.id} className="transition hover:bg-[#F8FAFF]">

                          <td className="px-4 py-4 text-sm text-gray-600">
                            {index + 1}
                          </td>

                          <td className="px-4 py-4">
                            <input
                              type="text"
                              value={activity.name}
                              disabled={!isEditingGrades}
                              onChange={(event) =>
                                updateActivity(activity.id, "name", event.target.value)
                              }
                              className="w-full min-w-[140px] rounded-md border border-transparent bg-transparent px-2 py-2 text-sm text-gray-800 outline-none focus:border-[#2B75D8] disabled:cursor-default"
                            />
                          </td>

                          <td className="px-4 py-4">
                            <input
                              type="date"
                              value={activity.date}
                              disabled={!isEditingGrades}
                              onChange={(event) =>
                                updateActivity(activity.id, "date", event.target.value)
                              }
                              className="rounded-md border border-transparent bg-transparent px-2 py-2 text-sm text-gray-600 outline-none focus:border-[#2B75D8] disabled:cursor-default"
                            />
                          </td>

                          <td className="px-4 py-4 text-center">
                            {/* POINTS EARNED */}
                            <input
                              type="number"
                              min="0"
                              max={activity.totalPoints}
                              step="any"
                              onWheel={(event) => event.currentTarget.blur()}
                              value={activity.pointsEarned}
                              disabled={!isEditingGrades}
                              onChange={(event) =>
                                updateActivity(activity.id, "pointsEarned", event.target.value)
                              }
                              className="w-20 rounded-md border border-[#2B75D8] bg-white px-2 py-2 text-center text-sm font-semibold text-[#0C4DA4] outline-none disabled:border-transparent disabled:bg-transparent"
                            />

                            {/* TOTAL POSSIBLE POINTS */}
                            <input
                              type="number"
                              min="1"
                              step="any"
                              onWheel={(event) => event.currentTarget.blur()}
                              value={activity.totalPoints}
                              disabled={!isEditingGrades}
                              onChange={(event) =>
                                updateActivity(activity.id, "totalPoints", event.target.value)
                              }
                              className="w-20 rounded-md border border-[#2B75D8] bg-white px-2 py-2 text-center text-sm font-semibold text-[#0C4DA4] outline-none disabled:border-transparent disabled:bg-transparent"
                            />
                          </td>

                          <td className="px-4 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => removeActivity(activity.id)}
                              disabled={!isEditingGrades}
                              className="rounded-full px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              Remove
                            </button>
                          </td>

                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-4 py-10 text-center text-sm text-gray-500">
                          No activities recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGE ACTIONS */}
              <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">

                <button
                  type="button"
                  onClick={() => {
                    setActivePage(5);
                    setIsEditingGrades(false);
                  }}
                  className="flex h-11 items-center justify-center rounded-full bg-[#2B75D8] px-6 text-sm font-semibold text-white transition hover:bg-[#0C4DA4]"
                >
                  <ChevronLeft size={17} className="mr-1" />
                  Back
                </button>

                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">

                  <button
                    type="button"
                    onClick={handleUndoGrades}
                    disabled={!isEditingGrades}
                    className="flex h-11 items-center justify-center rounded-full border border-[#2B75D8] px-5 text-sm font-semibold text-[#0C4DA4] transition hover:bg-[#EAF2FF] disabled:opacity-40"
                  >
                    Undo
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveGrades}
                    disabled={!isEditingGrades}
                    className="flex h-11 items-center justify-center rounded-full bg-[#2B75D8] px-5 text-sm font-semibold text-white transition hover:bg-[#0C4DA4] disabled:opacity-40"
                  >
                    Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSavedGradingActivities(
                        JSON.parse(JSON.stringify(gradingActivities))
                      );
                      setIsEditingGrades(true);
                    }}
                    className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#0C4DA4] px-5 text-sm font-semibold text-[#0C4DA4] transition hover:bg-[#EAF2FF]"
                  >
                    <Pencil size={15} />
                    Edit Grades
                  </button>

                </div>
              </div>

            </section>
          </div>
        )}
      </main>

      {/* STUDENT INFORMATION MODAL */}
      {viewStudent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onClick={() => setViewStudent(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4 sm:p-5">
              <h2 className="text-lg font-bold text-[#0C4DA4] sm:text-xl">
                Student Information
              </h2>

              <button
                type="button"
                onClick={() => setViewStudent(null)}
                className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <span className="text-xs text-gray-500">Student Name</span>
                <p className="mt-1 break-words font-semibold text-gray-800">
                  {viewStudent.name}
                </p>
              </div>

              <div>
                <span className="text-xs text-gray-500">LRN</span>
                <p className="mt-1 font-semibold text-gray-800">
                  {viewStudent.lrn}
                </p>
              </div>

              <div>
                <span className="text-xs text-gray-500">Grade Level</span>
                <p className="mt-1 font-semibold text-gray-800">
                  {viewStudent.grade}
                </p>
              </div>

              <div>
                <span className="text-xs text-gray-500">Section</span>
                <p className="mt-1 break-words font-semibold text-gray-800">
                  {viewStudent.section}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 p-4 sm:p-5">
              <button
                type="button"
                onClick={() => setViewStudent(null)}
                className="rounded-full bg-[#2B75D8] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[#0C4DA4]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
