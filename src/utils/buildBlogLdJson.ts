/**
 * Client-side mirror of unfaze-x-backend/src/utils/buildBlogLdJson.js
 * for admin preview only. Authoritative LD JSON is generated on save by the backend.
 */

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogLdJsonFields {
  title: string;
  metaDescription?: string;
  short_description?: string;
  imageUrl?: string;
  createdAt?: string | Date;
  faqs?: BlogFaq[];
}

interface LdJsonAnswer {
  "@type": "Answer";
  text: string;
}

interface LdJsonQuestion {
  "@type": "Question";
  name: string;
  acceptedAnswer: LdJsonAnswer;
}

export interface FAQPage {
  "@type": "FAQPage";
  mainEntity: LdJsonQuestion[];
}

export interface BlogPosting {
  "@type": "BlogPosting";
  headline: string;
  description: string;
  image: string;
  datePublished?: string | Date;
}

interface PostalAddress {
  "@type": "PostalAddress";
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
}

interface OpeningHoursSpecification {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

export interface LocalBusiness {
  "@type": "LocalBusiness";
  "@id": string;
  name: string;
  legalName: string;
  description: string;
  url: string;
  logo: string;
  telephone: string;
  email: string;
  foundingDate: string;
  address: PostalAddress;
  openingHoursSpecification: OpeningHoursSpecification[];
  sameAs: string[];
}

type LdJsonGraphItem = BlogPosting | LocalBusiness | FAQPage;

interface LdJsonWithGraph {
  "@context": "https://schema.org";
  "@graph": LdJsonGraphItem[];
}

type BlogLdJsonPayload = LdJsonWithGraph;

const UNFAZED_SOCIAL_LINKS = [
  "https://www.linkedin.com/company/unfazedtherapy",
  "https://www.instagram.com/unfazedtherapist/",
  "https://x.com/_weareunfazed",
  "https://www.youtube.com/@unfazedtherapy",
] as const;

function buildLocalBusinessLdJson(description: string): LocalBusiness {
  return {
    "@type": "LocalBusiness",
    "@id": "https://www.unfazed.in",
    name: "Unfazed",
    legalName: "Unfazed",
    description,
    url: "https://www.unfazed.in",
    logo: "https://www.unfazed.in/unfaze_logo.png",
    telephone: "+91-9194075097",
    email: "contact@unfazed.in",
    foundingDate: "2023",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "206, Shiv Ratan Estate, Parvati Bagla Road, Beside Rave 3",
      addressLocality: "Kanpur",
      addressRegion: "Uttar Pradesh",
      postalCode: "208002",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "07:00",
        closes: "22:00",
      },
    ],
    sameAs: [...UNFAZED_SOCIAL_LINKS],
  };
}

function filterValidFaqs(faqs?: BlogFaq[]): BlogFaq[] {
  if (!Array.isArray(faqs)) return [];
  return faqs.filter(
    (faq) => faq.question?.trim() && faq.answer?.trim()
  );
}

function buildFaqPageLdJson(faqs?: BlogFaq[]): FAQPage | null {
  const validFaqs = filterValidFaqs(faqs);
  if (!validFaqs.length) return null;

  return {
    "@type": "FAQPage",
    mainEntity: validFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer.trim(),
      },
    })),
  };
}

function isBlogPosting(item: LdJsonGraphItem): item is BlogPosting {
  return item["@type"] === "BlogPosting";
}

function narrowDatePublished(value: unknown): string | Date | undefined {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value;
  return undefined;
}

function serializeDatePublished(value: unknown): string | undefined {
  const datePublished = narrowDatePublished(value);
  if (datePublished instanceof Date) {
    return datePublished.toISOString();
  }
  return datePublished;
}

export function buildBlogLdJson({
  title,
  metaDescription,
  short_description,
  imageUrl,
  createdAt,
  faqs,
}: BlogLdJsonFields): BlogLdJsonPayload {
  const description =
    (metaDescription && metaDescription.trim()) ||
    (short_description && short_description.trim()) ||
    (title && title.trim()) ||
    "";

  const blogPosting: BlogPosting = {
    "@type": "BlogPosting",
    headline: title,
    description,
    image: imageUrl || "",
    datePublished: createdAt,
  };

  const localBusiness = buildLocalBusinessLdJson(description);
  const graph: LdJsonGraphItem[] = [blogPosting, localBusiness];

  const faqPage = buildFaqPageLdJson(faqs);
  if (faqPage) {
    graph.push(faqPage);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildBlogLdJsonString(fields: BlogLdJsonFields): string {
  const payload = buildBlogLdJson(fields);

  payload["@graph"] = payload["@graph"].map((item) => {
    if (!isBlogPosting(item)) return item;
    return {
      ...item,
      datePublished: serializeDatePublished(item.datePublished),
    };
  });

  return JSON.stringify(payload, null, 2);
}

/** Resolve image URL for preview (saved URL or proxy path; new File has no public URL yet). */
export function resolvePreviewImageUrl(
  blogImageUrl: File | string,
  savedImageUrl?: string
): string {
  if (blogImageUrl instanceof File) {
    return "";
  }
  if (typeof blogImageUrl === "string" && blogImageUrl) {
    const proxyMatch = blogImageUrl.match(/[?&]url=([^&]+)/);
    if (proxyMatch) {
      try {
        return decodeURIComponent(proxyMatch[1]);
      } catch {
        return savedImageUrl ?? "";
      }
    }
    if (blogImageUrl.startsWith("http")) {
      return blogImageUrl;
    }
  }
  return savedImageUrl ?? "";
}
