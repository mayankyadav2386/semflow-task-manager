import { CanvasAssignment, CanvasCourse, RishiverseRecord } from '../types';

export const INITIAL_CANVAS_COURSES: CanvasCourse[] = [
  {
    id: 'canvas-os',
    code: 'CS401',
    shortName: 'OS',
    name: 'Operating Systems',
    instructor: 'Prof. R. Kulkarni',
    term: 'Spring 2027 · 4th Sem',
    credits: 4,
    tone: 'slate',
    syllabusSummary:
      'Covers process management, CPU scheduling, synchronization, deadlocks, memory hierarchy, paging, virtual memory, and Unix-style file systems.',
    gradingPolicy: [
      { label: 'Mid-Sem Exam', weight: '25%' },
      { label: 'End-Sem Exam', weight: '35%' },
      { label: 'Systems Labs & Viva', weight: '25%' },
      { label: 'Quizzes & Attendance', weight: '15%' },
    ],
    modules: [
      {
        id: 'os-m1',
        title: 'Unit 1 · Processes & Threads',
        topics: ['PCB & context switch', 'User vs kernel threads', 'CPU scheduling algorithms'],
        completed: true,
      },
      {
        id: 'os-m2',
        title: 'Unit 2 · Synchronization & Deadlocks',
        topics: ['Mutexes & semaphores', 'Dining Philosophers', 'Banker’s Algorithm & recovery'],
        completed: false,
      },
      {
        id: 'os-m3',
        title: 'Unit 3 · Memory Management',
        topics: ['Paging & TLB', 'Page replacement (LRU/Clock)', 'Thrashing & working sets'],
        completed: false,
      },
      {
        id: 'os-m4',
        title: 'Unit 4 · File Systems & I/O',
        topics: ['Inodes & journaling', 'Disk scheduling', 'RAID fundamentals'],
        completed: false,
      },
    ],
  },
  {
    id: 'canvas-dbms',
    code: 'CS402',
    shortName: 'DBMS',
    name: 'Database Management Systems',
    instructor: 'Prof. S. Menon',
    term: 'Spring 2027 · 4th Sem',
    credits: 4,
    tone: 'terracotta',
    syllabusSummary:
      'Relational data modeling, ER diagrams, SQL query optimization, normalization (1NF to BCNF), indexing with B+ trees, ACID transactions, and concurrency control.',
    gradingPolicy: [
      { label: 'Mid-Sem Exam', weight: '20%' },
      { label: 'End-Sem Exam', weight: '35%' },
      { label: 'SQL Mini-Project', weight: '25%' },
      { label: 'Lab Sheets', weight: '20%' },
    ],
    modules: [
      {
        id: 'dbms-m1',
        title: 'Unit 1 · ER Modeling & Relational Algebra',
        topics: ['Weak entities', 'Relational calculus', 'Complex SQL joins'],
        completed: true,
      },
      {
        id: 'dbms-m2',
        title: 'Unit 2 · Normalization & Design',
        topics: ['Functional dependencies', '3NF & BCNF decomposition', 'Lossless joins'],
        completed: false,
      },
      {
        id: 'dbms-m3',
        title: 'Unit 3 · Indexing & Query Plans',
        topics: ['B+ tree insertion/split', 'Hash indexing', 'EXPLAIN query cost'],
        completed: false,
      },
      {
        id: 'dbms-m4',
        title: 'Unit 4 · Transactions & Recovery',
        topics: ['Two-phase locking (2PL)', 'Conflict serializability', 'WAL & ARIES overview'],
        completed: false,
      },
    ],
  },
  {
    id: 'canvas-daa',
    code: 'CS403',
    shortName: 'DAA',
    name: 'Design & Analysis of Algorithms',
    instructor: 'Prof. A. Deshmukh',
    term: 'Spring 2027 · 4th Sem',
    credits: 4,
    tone: 'sage',
    syllabusSummary:
      'Asymptotic analysis, Master Theorem, divide & conquer, greedy algorithms, dynamic programming, shortest paths, network flows, and NP-completeness.',
    gradingPolicy: [
      { label: 'Mid-Sem Exam', weight: '25%' },
      { label: 'End-Sem Exam', weight: '40%' },
      { label: 'Problem Sets', weight: '20%' },
      { label: 'Weekly Code Checks', weight: '15%' },
    ],
    modules: [
      {
        id: 'daa-m1',
        title: 'Unit 1 · Recurrences & Divide & Conquer',
        topics: ['Master Theorem', 'Merge/Quick sort analysis', 'Strassen’s matrix mult'],
        completed: true,
      },
      {
        id: 'daa-m2',
        title: 'Unit 2 · Greedy & Dynamic Programming',
        topics: ['Huffman coding', '0/1 Knapsack', 'LCS & matrix chain'],
        completed: true,
      },
      {
        id: 'daa-m3',
        title: 'Unit 3 · Graph Algorithms',
        topics: ['Dijkstra & Bellman-Ford', 'Floyd-Warshall', 'MST (Kruskal/Prim)'],
        completed: false,
      },
      {
        id: 'daa-m4',
        title: 'Unit 4 · Tractability & NP',
        topics: ['P vs NP classes', 'Polynomial reductions', 'Approximation basics'],
        completed: false,
      },
    ],
  },
  {
    id: 'canvas-cn',
    code: 'CS404',
    shortName: 'CN',
    name: 'Computer Networks',
    instructor: 'Prof. N. Iyer',
    term: 'Spring 2027 · 4th Sem',
    credits: 3,
    tone: 'amber',
    syllabusSummary:
      'Layered networking (OSI/TCP-IP), link-layer framing, IPv4/CIDR subnetting, routing algorithms, TCP congestion control, DNS, HTTP/3, and TLS basics.',
    gradingPolicy: [
      { label: 'Mid-Sem Exam', weight: '25%' },
      { label: 'End-Sem Exam', weight: '35%' },
      { label: 'Wireshark Labs', weight: '25%' },
      { label: 'Quizzes', weight: '15%' },
    ],
    modules: [
      {
        id: 'cn-m1',
        title: 'Unit 1 · Application & Transport',
        topics: ['HTTP/DNS flows', 'TCP 3-way handshake', 'Congestion control (AIMD)'],
        completed: true,
      },
      {
        id: 'cn-m2',
        title: 'Unit 2 · Network Layer & Subnetting',
        topics: ['CIDR & VLSM', 'NAT & DHCP', 'OSPF & BGP routing'],
        completed: false,
      },
      {
        id: 'cn-m3',
        title: 'Unit 3 · Data Link & Security',
        topics: ['CRC & framing', 'CSMA/CD & Wi-Fi', 'TLS handshake basics'],
        completed: false,
      },
    ],
  },
  {
    id: 'canvas-se',
    code: 'CS405',
    shortName: 'SE',
    name: 'Software Engineering',
    instructor: 'Prof. P. Sharma',
    term: 'Spring 2027 · 4th Sem',
    credits: 3,
    tone: 'plum',
    syllabusSummary:
      'Software lifecycle models, agile sprint planning, requirements specs, UML architecture diagrams, unit & integration testing, CI/CD pipelines, and code quality metrics.',
    gradingPolicy: [
      { label: 'Team Capstone Project', weight: '40%' },
      { label: 'Mid-Sem Exam', weight: '20%' },
      { label: 'End-Sem Exam', weight: '25%' },
      { label: 'Sprint Reviews', weight: '15%' },
    ],
    modules: [
      {
        id: 'se-m1',
        title: 'Unit 1 · Agile & Requirements',
        topics: ['User stories & SRS', 'Sprint velocity', 'Risk matrices'],
        completed: true,
      },
      {
        id: 'se-m2',
        title: 'Unit 2 · Architecture & UML',
        topics: ['Class & sequence diagrams', 'Design patterns', 'API contracts'],
        completed: false,
      },
      {
        id: 'se-m3',
        title: 'Unit 3 · Testing & Delivery',
        topics: ['Unit/E2E testing', 'Coverage metrics', 'CI/CD automation'],
        completed: false,
      },
    ],
  },
];

export const INITIAL_CANVAS_ASSIGNMENTS: CanvasAssignment[] = [
  {
    id: 'ca1',
    courseId: 'canvas-os',
    courseShortName: 'OS',
    title: 'Lab 4: Banker’s Algorithm Implementation (C/C++)',
    dueLabel: 'Today · 11:59 PM',
    points: 20,
    status: 'unsubmitted',
    tone: 'slate',
  },
  {
    id: 'ca2',
    courseId: 'canvas-dbms',
    courseShortName: 'DBMS',
    title: 'Sheet 4: BCNF & Lossless Join Proofs',
    dueLabel: 'Tomorrow · 11:59 PM',
    points: 15,
    status: 'unsubmitted',
    tone: 'terracotta',
  },
  {
    id: 'ca3',
    courseId: 'canvas-cn',
    courseShortName: 'CN',
    title: 'Wireshark Capture: TCP Handshake & Retransmission',
    dueLabel: 'Mon, 28 Dec · 5:00 PM',
    points: 25,
    status: 'missing',
    tone: 'amber',
  },
  {
    id: 'ca4',
    courseId: 'canvas-se',
    courseShortName: 'SE',
    title: 'Sprint 2: UML Sequence & Component Diagrams',
    dueLabel: 'Wed, 30 Dec · 11:59 PM',
    points: 30,
    status: 'unsubmitted',
    tone: 'plum',
  },
  {
    id: 'ca5',
    courseId: 'canvas-daa',
    courseShortName: 'DAA',
    title: 'Problem Set 5: Shortest Path & Bellman-Ford',
    dueLabel: 'Fri, 1 Jan · 11:59 PM',
    points: 20,
    status: 'unsubmitted',
    tone: 'sage',
  },
  {
    id: 'ca6',
    courseId: 'canvas-dbms',
    courseShortName: 'DBMS',
    title: 'Lab 3: Complex SQL Joins & Window Functions',
    dueLabel: 'Submitted Dec 21',
    points: 20,
    status: 'graded',
    score: 18.5,
    tone: 'terracotta',
  },
  {
    id: 'ca7',
    courseId: 'canvas-daa',
    courseShortName: 'DAA',
    title: 'Quiz 3: Greedy vs Dynamic Programming',
    dueLabel: 'Submitted Dec 19',
    points: 10,
    status: 'graded',
    score: 9,
    tone: 'sage',
  },
  {
    id: 'ca8',
    courseId: 'canvas-os',
    courseShortName: 'OS',
    title: 'Lab 3: POSIX Threads & Mutex Benchmarks',
    dueLabel: 'Submitted Dec 18',
    points: 20,
    status: 'submitted',
    tone: 'slate',
  },
];

export const SAMPLE_RISHIVERSE_SNAPSHOT: RishiverseRecord[] = [
  { code: 'CS401', name: 'Operating Systems', attended: 24, total: 30, matchedSubjectId: 'os' },
  { code: 'CS402', name: 'Database Systems', attended: 19, total: 26, matchedSubjectId: 'dbms' },
  { code: 'CS403', name: 'Design & Analysis of Algorithms', attended: 27, total: 31, matchedSubjectId: 'daa' },
  { code: 'CS404', name: 'Computer Networks', attended: 21, total: 27, matchedSubjectId: 'cn' },
  { code: 'CS405', name: 'Software Engineering', attended: 20, total: 26, matchedSubjectId: 'se' },
  { code: 'MA401', name: 'Discrete Math & Probability', attended: 24, total: 29, matchedSubjectId: 'dm' },
];

export const SAMPLE_RISHIVERSE_PASTE_TEXT = `CS401\tOperating Systems\t24\t30\t80.0%
CS402\tDatabase Systems\t19\t26\t73.1%
CS403\tDesign & Analysis of Algorithms\t27\t31\t87.1%
CS404\tComputer Networks\t21\t27\t77.8%
CS405\tSoftware Engineering\t20\t26\t76.9%
MA401\tDiscrete Math & Probability\t24\t29\t82.8%`;
