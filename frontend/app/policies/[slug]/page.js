import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES, POLICY_ORDER } from "@/components/policyContent";
import { Icon } from "@/components/ui";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) return { title: "Không tìm thấy chính sách" };
  return {
    title: policy.title,
    description: policy.summary,
  };
}

export default async function PolicyPage({ params }) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  const related = policy.related
    .filter((k) => POLICIES[k])
    .map((k) => POLICIES[k]);

  // Đảm bảo thứ tự liên kết liên quan nhất quán
  const allRelated = related.length
    ? related
    : POLICY_ORDER.filter((k) => k !== slug).map((k) => POLICIES[k]);

  return (
    <div className="info-page">
      <header className="info-hero">
        <div className="container">
          <div className="eyebrow">{policy.eyebrow}</div>
          <h1>{policy.title}</h1>
          <p>{policy.summary}</p>
          <div className="info-hero-meta">
            <span>Cập nhật lần cuối: {policy.updatedAt}</span>
            <span>Áp dụng cho nguyên mẫu Carbon Registry (ĐATN 2026.1)</span>
          </div>
        </div>
      </header>

      <div className="info-body">
        <div className="container">
          <div className="policy-layout">
            <nav className="policy-toc" aria-label="Mục lục chính sách">
              <h2>Mục lục</h2>
              <ol>
                {policy.sections.map((sec) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`}>
                      {sec.number}. {sec.title}
                    </a>
                    {sec.subsections && sec.subsections.length > 0 && (
                      <ol className="toc-sub">
                        {sec.subsections.map((sub) => (
                          <li key={sub.id}>
                            <a href={`#${sub.id}`}>
                              {sub.number}. {sub.title}
                            </a>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <article className="policy-article">
              {policy.sections.map((sec) => (
                <section key={sec.id} id={sec.id}>
                  <h2>
                    {sec.number}. {sec.title}
                  </h2>
                  {sec.paragraphs?.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                  {sec.list && (
                    <ul>
                      {sec.list.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {sec.subsections?.map((sub) => (
                    <div key={sub.id}>
                      <h3 id={sub.id}>
                        {sub.number}. {sub.title}
                      </h3>
                      {sub.paragraphs?.map((text, idx) => (
                        <p key={idx}>{text}</p>
                      ))}
                      {sub.list && (
                        <ul>
                          {sub.list.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </section>
              ))}

              <div className="policy-related">
                <h2>Chính sách liên quan</h2>
                <div className="policy-related-grid">
                  {allRelated.map((item) => (
                    <Link key={item.slug} href={`/policies/${item.slug}`} className="policy-card">
                      <h3>{item.title}</h3>
                      <p>{item.summary}</p>
                      <span className="policy-card-more">
                        Đọc chính sách <Icon name="arrowRight" size={14} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
