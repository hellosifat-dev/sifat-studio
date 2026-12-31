import fs from "node:fs";
import path from "node:path";
import { site, description, github, projects, email } from "@/content";
import Studio from "@/components/Studio";
export default function Home() {
  const cv = fs.existsSync(
    path.join(process.cwd(), "public", "Sifat-Ahmed-CV.pdf"),
  );
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            url: site,
            mainEntity: {
              "@type": "Person",
              name: "Sifat Ahmed",
              description,
              jobTitle: "Independent Software Developer",
              address: { "@type": "PostalAddress", addressCountry: "BD" },
              sameAs: [github],
              image: site + "/art/portrait.webp",
              knowsAbout: [
                "Linux",
                "TypeScript",
                "Python",
                "PyTorch",
                "React Native",
                "Open source",
              ],
            },
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Studio cv={cv} />
      <noscript>
        <style>{"main{display:none}body{overflow:auto!important}"}</style>
        <article className="plain">
          <h1>Sifat Ahmed</h1>
          <p>{description}</p>
          {projects.map((p) => (
            <section key={p.name}>
              <h2>
                <a href={p.url}>{p.name}</a>
              </h2>
              <p>{p.intro}</p>
              <p>{p.design}</p>
            </section>
          ))}
          <a href={github}>GitHub</a> · <a href={"mailto:" + email}>{email}</a>
        </article>
      </noscript>
    </>
  );
}
