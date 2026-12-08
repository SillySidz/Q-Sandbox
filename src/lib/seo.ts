import { VIDEO_EXPLAINERS } from './courseCurriculum';
import {
  BRAND_ALT_NAME,
  BRAND_NAME,
  RouteConfig,
  SITE_ORIGIN,
  SOCIAL_SAME_AS,
} from './routes';

export interface FaqEntry {
  q: string;
  a: string;
}

export const SHARED_FAQ: FaqEntry[] = [
  {
    q: 'Do students need coding experience?',
    a: 'No coding is required. Level 0 uses plain English and everyday visuals, and Circuit Studio uses drag-and-drop gate blocks with keyboard shortcuts.',
  },
  {
    q: 'Is this suitable for CBSE Class 9–12?',
    a: 'Yes. QSandbox fits high school physics, probability, and Atal Tinkering Lab periods in a single browser tab with zero installation.',
  },
  {
    q: 'Is QSandbox free for students?',
    a: 'Yes. Every simulator lab, curated video lesson, ruled note preview, and Device Credential is free with zero student signups.',
  },
  {
    q: 'Can schools request a workshop?',
    a: 'Yes. Schools, colleges, and training centres can request a 45-minute live workshop demo or download the brief on the Institutions page.',
  },
  {
    q: 'What certificate do learners get?',
    a: 'Passing Labs 1–5 unlocks the Foundations Device Credential, and passing all 10 labs unlocks the Advanced Device Credential.',
  },
];

function toIso8601Duration(mmss: string): string {
  const parts = mmss.split(':').map((n) => parseInt(n, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return `PT${parts[0]}M${parts[1]}S`;
  }
  if (parts.length === 3 && parts.every((p) => !Number.isNaN(p))) {
    return `PT${parts[0]}H${parts[1]}M${parts[2]}S`;
  }
  return 'PT10M';
}

export function getCanonicalUrl(canonicalPath: string): string {
  return canonicalPath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${canonicalPath}`;
}

export function buildRouteJsonLd(route: RouteConfig): Record<string, unknown> {
  const canonicalUrl = getCanonicalUrl(route.canonicalPath);
  const logoUrl = `${SITE_ORIGIN}/qsandbox-favicon.png`;

  const organizationNode = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: BRAND_NAME,
    alternateName: BRAND_ALT_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: logoUrl,
      width: 512,
      height: 512,
    },
    founder: {
      '@type': 'Person',
      name: 'B.P.K. Siddharth',
      url: `${SITE_ORIGIN}/about`,
      sameAs: SOCIAL_SAME_AS,
    },
    sameAs: SOCIAL_SAME_AS,
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: BRAND_NAME,
    alternateName: BRAND_ALT_NAME,
    url: `${SITE_ORIGIN}/`,
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/learn?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const softwareAppNode = {
    '@type': 'SoftwareApplication',
    '@id': `${SITE_ORIGIN}/studio#software`,
    name: 'QSandbox Quantum Circuit Simulator',
    alternateName: 'Q-Sandbox Circuit Studio',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web Browser',
    url: `${SITE_ORIGIN}/studio`,
    description:
      'Browser-based visual quantum circuit simulator with 2–4 qubit wires, H/X/Y/Z/S/T/CNOT/Measure gates, real-time 3D Bloch sphere visualization, and a 1,000-shot Monte Carlo sampler.',
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
  };

  const courseNode = {
    '@type': 'Course',
    '@id': `${SITE_ORIGIN}/learn#course`,
    name: 'Quantum Computing for Beginners',
    description:
      'A free, beginner-first quantum computing track spanning Level 0 visual analogies, 24 curated video lessons, and 10 verifiable hands-on simulator labs.',
    provider: { '@id': `${SITE_ORIGIN}/#organization` },
    isAccessibleForFree: true,
    educationalLevel: 'High School',
    syllabusSections: [
      {
        '@type': 'Syllabus',
        name: 'Level 0: First Contact Visual Analogies',
        url: `${SITE_ORIGIN}/basics`,
      },
      {
        '@type': 'Syllabus',
        name: 'Levels 1–8: Guided Video Lessons & Ruled Notes',
        url: `${SITE_ORIGIN}/learn`,
      },
      {
        '@type': 'Syllabus',
        name: '10-Lab Quantum Engineering Bootcamp',
        url: `${SITE_ORIGIN}/labs`,
      },
    ],
  };

  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: route.title,
    description: route.description,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    about: { '@id': `${SITE_ORIGIN}/#organization` },
  };

  const graph: Record<string, unknown>[] = [
    organizationNode,
    websiteNode,
    webPageNode,
  ];

  if (
    route.id === 'home' ||
    route.id === 'studio' ||
    route.id === 'online-quantum-circuit-simulator' ||
    route.id === 'tools' ||
    route.id === 'quantum-password-checker' ||
    route.id === 'openqasm-visualizer'
  ) {
    graph.push(softwareAppNode);
  }

  if (route.id === 'home' || route.id === 'learn' || route.id === 'labs' || route.id === 'basics') {
    graph.push(courseNode);
  }

  if (route.id !== 'home' && route.id !== 'notFound' && route.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumbs.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.label,
        item: getCanonicalUrl(item.path),
      })),
    });
  }

  if (
    route.id === 'home' ||
    route.id === 'learn' ||
    route.id === 'quantum-computing-for-schools'
  ) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: SHARED_FAQ.map((entry) => ({
        '@type': 'Question',
        name: entry.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: entry.a,
        },
      })),
    });
  }

  if (route.id === 'quantum-password-checker') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Will a quantum computer crack my 12-character password?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Grover’s quantum search algorithm gives a square-root speedup (roughly halving effective bit security), so a strong 14-to-16-character random password remains astronomically hard to brute-force.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which encryption algorithms are actually at risk from Shor’s algorithm?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Public-key RSA and Elliptic Curve Cryptography (ECC) are vulnerable once fault-tolerant quantum computers reach millions of physical qubits, which is why NIST standardized ML-KEM and ML-DSA post-quantum algorithms.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does this password checker send or store anything I type?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Everything runs locally in your browser memory—only password length and character diversity are inspected to estimate bits of entropy.',
          },
        },
      ],
    });
  }

  if (route.id === 'openqasm-visualizer') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do I need Qiskit or Python installed to view OpenQASM 2.0 circuits?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. QSandbox parses OpenQASM 2.0 gates (h, x, y, z, s, t, cx, measure) directly inside your browser and renders the live wire diagram, Bloch sphere, and 1,000-shot probabilities.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I edit the visualized OpenQASM circuit in Circuit Studio?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Click Open in Circuit Studio to transfer the parsed qubits and gates directly into QSandbox’s interactive drag-and-drop workbench.',
          },
        },
      ],
    });
  }

  if (route.id === 'learn') {
    const videoEntries = Object.values(VIDEO_EXPLAINERS).flatMap((level) =>
      (level.videos || []).map((v) => ({
        '@type': 'VideoObject',
        name: v.title,
        description: v.description,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
        uploadDate: '2026-01-15T00:00:00+05:30',
        duration: toIso8601Duration(v.duration),
        contentUrl: v.youtubeUrl,
        embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
        publisher: {
          '@type': 'Organization',
          name: BRAND_NAME,
          url: `${SITE_ORIGIN}/`,
        },
      }))
    );
    graph.push(...videoEntries);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyClientSeo(route: RouteConfig): void {
  if (typeof document === 'undefined') return;
  const canonicalUrl = getCanonicalUrl(route.canonicalPath);

  document.title = route.title;

  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', canonicalUrl);

  upsertMeta('name', 'description', route.description);
  upsertMeta('name', 'keywords', route.keywords);
  upsertMeta(
    'name',
    'robots',
    route.indexable === false ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
  );
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', route.title);
  upsertMeta('property', 'og:description', route.description);
  upsertMeta('name', 'twitter:title', route.title);
  upsertMeta('name', 'twitter:description', route.description);

  let jsonLdScript = document.getElementById('qsandbox-ld-json');
  if (!jsonLdScript) {
    jsonLdScript = document.querySelector('script[type="application/ld+json"]');
  }
  if (!jsonLdScript) {
    jsonLdScript = document.createElement('script');
    jsonLdScript.id = 'qsandbox-ld-json';
    jsonLdScript.setAttribute('type', 'application/ld+json');
    document.head.appendChild(jsonLdScript);
  }
  jsonLdScript.textContent = JSON.stringify(buildRouteJsonLd(route));
}
