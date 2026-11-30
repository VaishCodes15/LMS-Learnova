// One place for all course categories (used by create course, edit course and search filter).
// NOTE: keep existing values unchanged - old courses are saved with these exact names.
export const CATEGORY_GROUPS = [
  {
    group: "Web Development",
    items: [
      "Frontend Development",
      "Backend Development",
      "Fullstack Development",
      "MERN Stack Development",
      "HTML",
      "CSS",
      "Javascript",
      "TypeScript",
      "React JS",
      "Next JS",
      "Node JS",
      "Angular",
      "Vue JS",
      "PHP",
      "Django",
    ],
  },
  {
    group: "Programming Languages",
    items: ["Python", "Java", "C", "C++", "C#", "Go", "Rust", "Kotlin", "Data Structures & Algorithms"],
  },
  {
    group: "Data Science & AI",
    items: [
      "Data Science",
      "Data Analytics",
      "Machine Learning",
      "Deep Learning",
      "Artificial Intelligence",
      "Generative AI",
    ],
  },
  {
    group: "Databases",
    items: ["MongoDB", "MySQL", "PostgreSQL", "SQL"],
  },
  {
    group: "Mobile Development",
    items: ["Android Development", "iOS Development", "Flutter", "React Native"],
  },
  {
    group: "Cloud & DevOps",
    items: ["Docker", "Kubernetes", "AWS", "Microsoft Azure", "Google Cloud", "DevOps", "Linux", "Git & GitHub"],
  },
  {
    group: "Cyber Security",
    items: ["Cyber Security", "Ethical Hacking"],
  },
  {
    group: "Design",
    items: ["UI/UX Design", "Graphic Design", "Figma"],
  },
  {
    group: "Business & Career",
    items: [
      "Digital Marketing",
      "Entrepreneurship",
      "Finance & Accounting",
      "Communication Skills",
      "Interview Preparation",
    ],
  },
  {
    group: "Other",
    items: ["Other"],
  },
];

// flat list: ["Frontend Development", "Backend Development", ...]
export const ALL_CATEGORIES = CATEGORY_GROUPS.flatMap((g) => g.items);
