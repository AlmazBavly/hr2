const skillAliases: ReadonlyArray<readonly string[]> = [
  ['JavaScript', 'JS', 'Java Script', 'джаваскрипт', 'яваскрипт'],
  ['TypeScript', 'TS', 'Type Script', 'тайпскрипт', 'типскрипт'],
  ['Java', 'джава', 'ява'],
  ['React', 'React.js', 'React JS', 'ReactJS', 'реакт'],
  ['React Native', 'ReactNative', 'реакт натив'],
  ['Preact', 'Preact.js', 'Preact JS', 'PreactJS'],
  ['Node.js', 'Node JS', 'NodeJS', 'нода', 'нод жс'],
  ['Next.js', 'Next JS', 'NextJS', 'некст жс'],
  ['Vue.js', 'Vue', 'Vue JS', 'VueJS', 'вью'],
  ['Angular', 'ангуляр'],
  ['AngularJS', 'Angular.js', 'Angular JS'],
  ['PostgreSQL', 'Postgres', 'Postgre SQL', 'постгрес', 'постгрескл'],
  ['MySQL', 'My SQL', 'майскл'],
  ['MariaDB', 'Maria DB'],
  ['Microsoft SQL Server', 'MS SQL Server', 'MSSQL', 'SQL Server'],
  ['SQLite', 'SQL Lite'],
  ['MongoDB', 'Mongo', 'Mongo DB', 'монгодб'],
  ['Kubernetes', 'K8s', 'кубернетес'],
  ['Docker', 'докер'],
  ['Python', 'питон', 'пайтон'],
  ['Django', 'джанго'],
  ['Flask', 'фласк'],
  ['C', 'си'],
  ['C++', 'си плюс плюс'],
  ['C#', 'C Sharp', 'CSharp', 'си шарп'],
  ['.NET', 'dotnet', 'dot net', 'дотнет'],
  ['ASP.NET', 'ASP NET', 'ASPNET'],
  ['ASP.NET Core', 'ASP NET Core', 'ASPNET Core'],
  ['CI/CD', 'CI CD', 'CI-CD', 'CICD'],
  ['Командная работа', 'Работа в команде', 'Teamwork', 'Team work'],
  ['Управление проектами', 'Project management'],
  ['Английский язык', 'Английский', 'English', 'English language'],
  ['Русский язык', 'Русский', 'Russian', 'Russian language'],
];

function normalizeSkillName(name: string): string {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\s+/gu, ' ')
    .replace(/ *([./+#-]) */g, '$1')
    .trim();
}

const knownNames = new Map<string, string>();
for (const [canonical, ...aliases] of skillAliases) {
  const key = normalizeSkillName(canonical);
  for (const name of [canonical, ...aliases]) knownNames.set(normalizeSkillName(name), key);
}

const typoCandidates = [...knownNames].filter(([name]) => /^[a-zа-я]{7,}$/u.test(name));

/** One insertion, deletion, substitution, or swap of two adjacent letters. */
function isOneEditAway(first: string, second: string): boolean {
  if (Math.abs(first.length - second.length) > 1 || first === second) return false;
  const [shorter, longer] = first.length <= second.length ? [first, second] : [second, first];
  let index = 0;
  while (index < shorter.length && shorter[index] === longer[index]) index += 1;

  if (shorter.length !== longer.length) {
    return shorter.slice(index) === longer.slice(index + 1);
  }
  if (shorter.slice(index + 1) === longer.slice(index + 1)) return true;

  return shorter[index] === longer[index + 1] &&
    shorter[index + 1] === longer[index] &&
    shorter.slice(index + 2) === longer.slice(index + 2);
}

function resolveSkillName(normalized: string) {
  const exact = knownNames.get(normalized);
  if (exact) return { normalized, canonical: exact, corrected: false };

  if (/^[a-zа-я]{7,}$/u.test(normalized)) {
    const candidates = new Set(
      typoCandidates
        .filter(([name]) => isOneEditAway(normalized, name))
        .map(([, canonical]) => canonical),
    );
    if (candidates.size === 1) {
      return { normalized, canonical: candidates.values().next().value, corrected: true };
    }
  }

  return { normalized, canonical: undefined, corrected: false };
}

type Skill = { name: string; level: number };

export function createSkillMatcher(skills: readonly Skill[]) {
  const available = skills.map((skill) => ({ skill, ...resolveSkillName(normalizeSkillName(skill.name)) }));

  return (requirementName: string): Skill | undefined => {
    const requirement = resolveSkillName(normalizeSkillName(requirementName));
    if (!requirement.normalized) return undefined;

    let match: Skill | undefined;
    let bestRank = 0;
    for (const { skill, normalized, canonical, corrected } of available) {
      let rank = 0;
      if (normalized === requirement.normalized) {
        rank = 3;
      } else if (canonical && canonical === requirement.canonical &&
        !(corrected && requirement.corrected)) {
        rank = corrected || requirement.corrected ? 1 : 2;
      }
      if (rank > bestRank || (rank > 0 && rank === bestRank && match && skill.level > match.level)) {
        match = skill;
        bestRank = rank;
      }
    }
    return match;
  };
}
