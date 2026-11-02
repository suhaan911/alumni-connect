import { Link } from "react-router-dom";
import { Briefcase, GraduationCap, MessageSquare, Send, Sparkles, UserPlus } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

const features = [
  { icon: Sparkles, title: "Smart Matching", text: "Get alumni recommendations ranked by skills and interests, with clear reasons." },
  { icon: Send, title: "Structured Mentorship", text: "Send a request, track its status and share feedback, all in one place." },
  { icon: Briefcase, title: "Opportunities", text: "Internships, jobs, referrals and events shared by alumni reach everyone." },
];

const steps = [
  { icon: UserPlus, title: "Create your profile", text: "Add your skills, interests and the career you are aiming for." },
  { icon: Sparkles, title: "Get matched", text: "See alumni ranked by how well they fit, and why." },
  { icon: Send, title: "Request mentorship", text: "Pick a topic, explain your goal and send the request." },
  { icon: MessageSquare, title: "Chat and grow", text: "Once accepted, talk directly and share feedback afterwards." },
];

export default function Landing() {
  return (
    <div>
      <nav className="landing-nav">
        <div className="logo"><GraduationCap size={26} /> AlumniConnect</div>
        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/login" className="btn btn-outline">Login</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="hero">
        <h1>Find the right alumni mentor for your career</h1>
        <p>Connect with SMVITM alumni who match your skills and interests, get guidance, and discover opportunities.</p>
        <div className="nav-actions">
          <Link to="/register?role=student" className="btn btn-primary">Join as Student</Link>
          <Link to="/register?role=alumni" className="btn btn-outline">Join as Alumni</Link>
        </div>
      </section>

      <section className="features">
        {features.map(({ icon: Icon, title, text }) => (
          <div className="card feature" key={title}>
            <div className="icon-box"><Icon size={22} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="section">
        <h2>How it works</h2>
        <p className="section-sub">Four simple steps from sign-up to guidance.</p>
        <div className="steps">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div className="step card" key={title}>
              <div className="step-num">{i + 1}</div>
              <Icon size={22} color="var(--primary)" />
              <h3>{title}</h3>
              <p className="muted small">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <h2>Ready to connect?</h2>
        <p style={{ marginBottom: 18, opacity: 0.9 }}>Join students and alumni already building their network.</p>
        <Link to="/register" className="btn">Create your account</Link>
      </section>

      <footer className="footer">
        <span>© 2026 AlumniConnect · Dept. of Artificial Intelligence and Data Science</span>
        <span>Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal</span>
      </footer>
    </div>
  );
}