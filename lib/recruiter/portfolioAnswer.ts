import { achievements, certifications, experience, profile, projects, skillGroups } from "@/data/content";

const bullets = (items: string[]) => items.map((item) => "- " + item).join("\n");
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim();
const aliases: Record<string, string[]> = {
  jcms: ["judicial", "case management", "court"],
  deepfake: ["deep fake", "deepfakes"],
  smartaudit: ["smart audit"],
  college: ["college management"],
};
function findProject(question: string) {
  return projects.find((project) => [
    normalize(project.name),
    ...(project.id === "college" ? [] : [project.id]),
    ...(aliases[project.id] ?? []),
  ].some((term) => (" " + question + " ").includes(" " + term + " ")));
}

// Key-free answers are assembled only from the same public data as the portfolio.
export function portfolioAnswer(message: string, history: {role: string; content: string}[]) {
  const q = normalize(message);
  if (/\b(resume|cv)\b/i.test(message.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))
    return "Here’s Kanasu’s résumé: " + profile.resume;
  if (/\b(contact|reach|email|mail|linkedin|hire|connect|available|availability|open to)\b/.test(q))
    return "Kanasu is open to software development internships and graduate roles.\n\n" + bullets([profile.email, profile.linkedin]);
  if (/\bgithub\b/.test(q)) return "Kanasu’s GitHub profile: " + profile.github;

  let project = findProject(q);
  if (!project && /\b(it|its|that project|more|stack|team|her role|technologies|built with)\b/.test(q)) {
    const last = history.at(-2);
    if (last?.role === "user") project = findProject(normalize(last.content));
  }
  if (project) {
    const intro = "**" + project.name + "** (" + project.kind + ")\n\n" + project.tagline;
    const stack = project.stack.length ? "\n\n**Tools** " + project.stack.join(", ") : "";
    const details = /\b(details|more|highlights)\b/.test(q) && project.highlights.length
      ? project.highlights : project.contribution;
    return intro + "\n\n" + bullets(details) + stack;
  }
  if (/\b(cyient|internships?|intern|power bi|experience|work history|worked|jobs?)\b/.test(q)) {
    const job = experience.find((item) => item.type === "Internship")!;
    return "**" + job.title + " at " + job.org + " (" + job.when + ")**\n\n" + bullets(job.points);
  }
  if (/\b(cgpa|gpa|degree|education|college|study|studying|university|graduate|graduation|academics)\b/.test(q))
    return profile.degree + " at " + profile.college + ", class of " + profile.graduation + ". " + achievements.find((item) => item.meta === "Academics")?.title + " through semester 6.";
  if (/\b(certifications?|certificates?|cisco|courses?)\b/.test(q))
    return "Kanasu’s Cisco Networking Academy courses include:\n\n" + bullets(certifications);
  if (/\b(achievements?|awards?|hackathons?|won|wins?|prizes?|milestones?|unisys|scaler)\b/.test(q))
    return bullets(achievements.map((item) => "**" + item.title + "** — " + item.detail));
  if (/\b(projects?|built|build|apps?|portfolio|work)\b/.test(q))
    return bullets(projects.map((p) => "**" + p.name + "** — " + p.tagline)) + "\n\nAsk about any project by name for her contribution.";
  const skill = skillGroups.flatMap((group) => group.skills).find((s) =>
    s.name.split(/ & | \(/).some((term) => (" " + q + " ").includes(" " + normalize(term) + " ")));
  if (skill) return "**" + skill.name + "**\n\nFrom Kanasu’s portfolio: “" + skill.evidence + "”";
  if (/\b(skills?|stack|tools?|languages?|technologies|tech|coding|programming|strengths?|technical)\b/.test(q))
    return bullets(skillGroups.map((group) => "**" + group.title + "** — " + group.skills.map((s) => s.name).join(", ")));
  if (/\b(hi|hello|hey|who|about|introduce|background|location|based|from|live|summary|yourself)\b/.test(q))
    return profile.fullName + " is a " + profile.role + " based in " + profile.location + ". She built the JCMS admin app and worked on an award-winning deepfake detector. Ask about her projects, skills or Cyient internship.";
  if (/\b(thanks|thank you)\b/.test(q)) return "You’re welcome! Would you like Kanasu’s résumé or contact details?";
  return "I couldn’t match that to Kanasu’s portfolio. Try asking about her skills, JCMS, internship, awards or education. You can also email " + profile.email + ".";
}
