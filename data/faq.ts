export interface FaqItem {
  question: string;
  answer: string;
}

export const faqData: FaqItem[] = [
  {
    question: "What are your UI, frontend, and animation development costs?",
    answer:
      "UI and frontend development typically starts around ₹8,000–₹15,000 depending on the number of screens, responsive requirements, component complexity, animations, and interactions. I use React, Next.js, GSAP, Framer Motion, and CSS animations for page transitions, scroll interactions, micro-interactions, and hover effects. The final cost depends on the overall UI and animation scope.",
  },
  {
    question: "What are your Node.js and MERN development costs?",
    answer:
      "Node.js backend development generally starts around ₹15,000, while complete MERN applications can start around ₹30,000. Pricing depends on API complexity, database architecture, authentication, admin functionality, integrations, deployment requirements, and the overall application scope.",
  },
  {
    question: "How much does Supabase and database development cost?",
    answer:
      "Supabase projects typically start around ₹10,000. The cost depends on authentication, PostgreSQL database design, Row Level Security, storage, realtime functionality, API requirements, and the complexity of the application.",
  },
  {
    question: "What AI technologies and integrations do you provide?",
    answer:
      "I work with AI APIs and LLM services such as Groq and OpenAI for AI assistants, RAG pipelines, recommendations, content generation, and intelligent application features. AI development can start around ₹15,000. I also implement email OTP, Google OAuth, JWT authentication, protected routes, role-based access, REST APIs, payments, email services, and cloud storage.",
  },
  {
    question:
      "Can you improve an existing project, and what determines the final price?",
    answer:
      "Yes. I can work with existing React, Next.js, Node.js, or MERN projects to improve the UI, fix issues, integrate new features, optimize components, improve API communication, and enhance overall performance. Final project pricing depends on scope, screen count, backend/database requirements, integrations, testing, deployment, and timeline.",
  },
];
