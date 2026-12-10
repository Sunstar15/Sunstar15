import Link from "next/link"
import { ArrowRight } from "lucide-react"

const pillars = ["Divine Intelligence", "Divine Strategy", "Personal Transformation", "Leadership Development", "Systems and Organisational Excellence", "Marketplace and Professional Influence", "Kingdom Impact and Generational Legacy"]
const values = ["Spiritual depth", "Integrity", "Excellence", "Accountability", "Innovation", "Service", "Unity", "Sustainability"]
const approach = ["Prayer", "Scriptural Alignment", "Discernment", "Wisdom", "Strategy", "Execution", "Evaluation", "Improvement"]

export function Pillars({ compact = false }: { compact?: boolean }) {
  return <section className="foundation-pillars section-pad" id="pillars"><div className="shell"><div className="foundation-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> OUR SEVEN PILLARS</div><h2>Purpose put into <em>practice.</em></h2></div><p>Seven areas that shape our approach to developing people and advancing Kingdom impact.</p></div><div className="pillar-list">{pillars.map((pillar) => <div className="pillar-item" key={pillar}><span aria-hidden="true">✦</span><h3>{pillar}</h3></div>)}</div>{compact && <Link href="/about#pillars" className="text-link">Explore our foundation <ArrowRight size={16}/></Link>}</div></section>
}

export function MinistryFoundation() {
  return <><section className="foundation-mandate section-pad" id="mandate"><div className="shell foundation-mandate-inner"><div><div className="eyebrow"><span className="eyebrow-line"/> OUR MANDATE</div><h2>Equipped for purpose.<br/><em>Ready to make a difference.</em></h2></div><div><p>Grace Breed International is committed to developing spiritually mature, purpose-driven and strategically equipped people who understand God&apos;s purposes, develop their gifts, solve problems, create value and advance Kingdom impact.</p><p>Understanding our times. Discerning God&apos;s purposes. Developing people. Creating value. Transforming generations.</p></div></div></section><Pillars/><section className="foundation-values section-pad"><div className="shell"><div className="foundation-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> WHAT GUIDES US</div><h2>Our <em>values.</em></h2></div><p>Principles for spiritual growth, service and responsible leadership.</p></div><div className="foundation-values-list">{values.map((value) => <span key={value}>{value}</span>)}</div><div className="foundation-approach"><h3>Our approach</h3><ol>{approach.map((step) => <li key={step}>{step}</li>)}</ol></div></div></section></>
}
