import { useContent } from '../../content/useContent'

export function SkillsSection() {
  const { skills } = useContent()
  return (
    <div className="section">
      {skills.map((category) => (
        <section key={category.id} className="card">
          <h3>{category.label}</h3>
          <ul className="tags">
            {category.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
