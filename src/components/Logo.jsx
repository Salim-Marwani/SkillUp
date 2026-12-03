// src/components/Logo.jsx : logo SkillUp (symbole SVG + nom "Skill<U>p").
// Les couleurs sont fixes : Skill et p en sauge, <U> en jaune (voir .marque dans global.css).

function Logo() {
  return (
    <>
      <svg width="44" height="44" viewBox="0 0 100 100" aria-hidden="true">
        {/* Attributs SVG en camelCase dans JSX : strokeWidth, strokeLinecap, strokeLinejoin */}
        <rect x="36" y="8" width="28" height="84" rx="9" fill="#8450CB" />
        <rect x="8" y="36" width="84" height="28" rx="9" fill="#8450CB" />
        <path d="M41 40 L31 50 L41 60" fill="none" stroke="#EAB901" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M47 66 L55 34" stroke="#EAB901" strokeWidth="6" strokeLinecap="round" />
        <path d="M59 40 L69 50 L59 60" fill="none" stroke="#90A994" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* Le texte "<U>" est écrit entre accolades : sinon JSX le lirait comme une balise */}
      <span>
        Skill<span className="u">{'<U>'}</span>p
      </span>
    </>
  );
}

export default Logo;
