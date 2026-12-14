import type { Metadata } from 'next';
import { Fragment } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllResources,
  getResourceBySlug,
  resourceTopics,
  resourceProductDefaults,
  type ResourceTopic,
} from '@/lib/resources';
import { formatDate } from '@/lib/blog';
import { MEMBERSHIP_PRICE_YEAR, MONTHLY_PLAN_PRICE } from '@/lib/membership';
import { renderBlock, getTableOfContents, getArticleBodyText } from '@/lib/content-blocks';
import type { ContentBlock } from '@/lib/content-blocks';
import { getCategoryBySlug } from '@/lib/ideas';
import RelatedBlogPosts from '@/components/resources/RelatedBlogPosts';
import StickyTOC from '@/components/blog/StickyTOC';
import MobileTOC from '@/components/blog/MobileTOC';
import ReadingProgress from '@/components/blog/ReadingProgress';
import ScrollReveal from '@/components/shared/ScrollReveal';
import BlogQuizCTA from '@/components/blog/BlogQuizCTA';
import InlineQuizCard from '@/components/blog/InlineQuizCard';
import { Tape, PAPER_SHADOW } from '@/components/shared/Paper';
import TryItThisWeek from '@/components/blog/TryItThisWeek';
import { RESOURCE_TOPIC_TO_PRODUCT_CATEGORY } from '@/lib/cross-links';
import { getLeadMagnetForResource, INLINE_CAPTURE_GUIDES, inlineCaptureIndex, QUIZ_FIRST_PAGES } from '@/lib/lead-magnets';
import BlogInlineEmailCapture from '@/components/blog/BlogInlineEmailCapture';

const BlogExitIntentPopup = dynamic(() => import('@/components/blog/BlogExitIntentPopup'));

const imgBgByTopic: Record<ResourceTopic, string> = {
  'real-world-learning': '#DDE5D2',
  'nature-stem': '#CFDCC4',
  'worldschooling': '#E8C8AE',
  'creativity-maker': '#F2DECF',
  'ai-digital-literacy': '#F5E7BC',
  'homeschool-journey': '#DAD7CD',
  'future-ready-skills': '#DDE5D2',
  'stem-for-kids': '#CFDCC4',
};

interface ResourcePageProps {
  params: Promise<{ slug: string }>;
}

// Only the slugs built below exist. Without this, an unknown slug started
// streaming the store loading shell with a 200 before notFound() ran, so wrong
// URLs answered 200 + noindex instead of a real 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllResources().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = getResourceBySlug(slug);
  if (!resource) return {};

  return {
    // Add the site suffix only when the whole thing still fits Google's
    // ~60-character cutoff; otherwise the keyword-led title stands alone.
    title: (() => {
      const t = resource.seoTitle ?? resource.title;
      return t.length + 21 <= 60 ? t : { absolute: t };
    })(),
    description: resource.metaDescription ?? resource.excerpt,
    keywords: resource.keywords,
    alternates: {
      canonical: `https://anywherelearning.co/guides/${resource.slug}`,
    },
    openGraph: {
      title: resource.title,
      description: resource.metaDescription ?? resource.excerpt,
      type: 'article',
      publishedTime: resource.publishedAt,
      modifiedTime: resource.dateModified || resource.publishedAt,
      authors: [resource.author.name],
      url: `https://anywherelearning.co/guides/${resource.slug}`,
      images: [
        {
          url: resource.heroImage
            ? `https://anywherelearning.co${resource.heroImage}`
            : 'https://anywherelearning.co/og-default.jpg',
          width: 1200,
          height: 630,
          alt: resource.title,
        },
      ],
    },
  };
}

/**
 * Maps each guide pillar to the most relevant /ideas category hub. Linking to
 * the category (rather than a single list) lets authority flow to every list
 * inside it. Broad guides point at the main /ideas hub.
 */
const GUIDE_TO_IDEAS: Record<string, { href: string; label: string; text: string }> = {
  'ai-digital-literacy': {
    href: '/ideas/ai-digital',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable AI and digital literacy checklists for kids.',
  },
  'creativity-maker-activities': {
    href: '/ideas/creative',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable creative and maker checklists for kids.',
  },
  'worldschooling-guide': {
    href: '/ideas/travel',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable travel and worldschool checklists for kids.',
  },
  'life-skills-for-kids': {
    href: '/ideas/life-skills',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable life skills and chores checklists for kids.',
  },
  'nature-based-learning': {
    href: '/ideas/nature',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable nature and outdoor checklists for kids.',
  },
  'stem-for-kids': {
    href: '/ideas/stem',
    label: 'Browse the checklists',
    text: 'Want ready-to-use activities? Browse our free printable STEM and engineering checklists for kids.',
  },
  'real-world-learning': {
    href: '/ideas',
    label: 'Browse all checklists',
    text: 'Want ready-to-use activities? Browse our free printable activity checklists across every category.',
  },
  'homeschool-journey': {
    href: '/ideas',
    label: 'Browse all checklists',
    text: 'Want ready-to-use activities? Browse our free printable activity checklists across every category.',
  },
}

/**
 * Inject a CTA card linking the guide to its matching free idea-list category.
 * Cross-links pillars to the printable checklists. Skips if already present.
 */
function injectIdeaListLink(guideSlug: string, content: ContentBlock[]): ContentBlock[] {
  const target = GUIDE_TO_IDEAS[guideSlug];
  if (!target) return content;

  // Validate category exists when it's a category link (not the /ideas hub).
  const catSlug = target.href.split('/ideas/')[1];
  if (catSlug && !getCategoryBySlug(catSlug)) return content;

  const alreadyLinks = content.some(
    (b) => b.type === 'cta' && b.href.includes('/ideas'),
  );
  if (alreadyLinks) return content;

  const ctaBlock: ContentBlock = {
    type: 'cta',
    text: target.text,
    href: target.href,
    label: target.label,
  };

  const lastParagraphIdx = content.map((b) => b.type).lastIndexOf('paragraph');
  if (lastParagraphIdx === -1) return [...content, ctaBlock];
  const result = [...content];
  result.splice(lastParagraphIdx + 1, 0, ctaBlock);
  return result;
}

function injectCallouts(resource: { content: ContentBlock[]; topic: ResourceTopic; recommendedProduct?: string }): ContentBlock[] {
  const hasProduct = resource.content.some((b) => b.type === 'product-callout');
  if (hasProduct) return resource.content;

  const defaults = resourceProductDefaults[resource.topic];
  if (!defaults) return resource.content;

  if (!resource.recommendedProduct) return resource.content;

  const productSlug = resource.recommendedProduct || defaults.product;

  const h2Indices = resource.content
    .map((b, i) => (b.type === 'heading' && b.level === 2 ? i : -1))
    .filter((i) => i >= 0);

  if (h2Indices.length < 2) return resource.content;

  const total = resource.content.length;
  const target35 = Math.floor(total * 0.35);

  const productIdx = h2Indices.reduce(
    (best, idx) => (Math.abs(idx - target35) < Math.abs(best - target35) ? idx : best),
    h2Indices[0],
  );

  const result: ContentBlock[] = [];
  for (let i = 0; i < resource.content.length; i++) {
    if (i === productIdx) result.push({ type: 'product-callout', slug: productSlug });
    result.push(resource.content[i]);
  }
  return result;
}

export default async function ResourceDetailPage({ params }: ResourcePageProps) {
  const { slug } = await params;
  const resource = getResourceBySlug(slug);
  if (!resource) notFound();

  const topicMeta = resourceTopics[resource.topic];
  const contentWithCallouts = injectIdeaListLink(slug, injectCallouts(resource));
  const toc = getTableOfContents(contentWithCallouts);

  const articleBody = getArticleBodyText(resource.content);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: resource.title,
    description: resource.excerpt,
    datePublished: resource.publishedAt,
    dateModified: resource.dateModified || resource.publishedAt,
    image: resource.heroImage
      ? `https://anywherelearning.co${resource.heroImage}`
      : 'https://anywherelearning.co/og-default.jpg',
    keywords: resource.keywords?.join(', '),
    articleBody,
    wordCount: articleBody.split(/\s+/).length,
    articleSection: topicMeta.label,
    author: {
      '@type': 'Person',
      '@id': 'https://anywherelearning.co/about#amelie',
      name: resource.author.name,
      url: 'https://anywherelearning.co/about',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Anywhere Learning',
      url: 'https://anywherelearning.co',
      logo: {
        '@type': 'ImageObject',
        url: 'https://anywherelearning.co/logo-icon-transparent.png',
        width: 1200,
        height: 867,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://anywherelearning.co/guides/${resource.slug}`,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['article [data-summary]', 'article h1', 'article p:first-of-type'],
    },
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://anywherelearning.co' },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://anywherelearning.co/guides' },
      { '@type': 'ListItem', position: 3, name: resource.title, item: `https://anywherelearning.co/guides/${resource.slug}` },
    ],
  };

  const faqItems = resource.content
    .filter((b): b is { type: 'faq'; items: { question: string; answer: string }[] } => b.type === 'faq')
    .flatMap((b) => b.items);

  const faqLd = faqItems.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') },
    })),
  } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}

      <ReadingProgress />

      <main className="bg-[#F2EFE4]">
        {/* 01 BREADCRUMB */}
        <div>
          <div className="mx-auto max-w-[1180px] px-6">
            <nav
              aria-label="Breadcrumb"
              className="pt-6 flex flex-wrap items-center gap-2.5 text-[13px] text-gray-500"
            >
              <Link href="/guides" className="text-gray-600 hover:text-forest-dark transition-colors no-underline">
                Guides
              </Link>
              <span aria-hidden="true" className="text-[#C9C5B7]">&rsaquo;</span>
              <span className="text-gray-500 truncate max-w-[280px] sm:max-w-none">{resource.title}</span>
            </nav>
          </div>
        </div>

        {/* 02 ARTICLE HEADER */}
        <header className="text-center pt-10 md:pt-12 pb-8 md:pb-10">
          <div className="mx-auto max-w-[880px] px-6">
            <ScrollReveal immediate>
              <span
                className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: topicMeta.color }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: topicMeta.color }}
                  aria-hidden="true"
                />
                {topicMeta.label}
              </span>
              <h1 className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.04] tracking-tight mt-4 max-w-[880px] mx-auto text-balance">
                {resource.title}
              </h1>
              <p className="mt-5 max-w-[680px] mx-auto font-display italic text-[clamp(1.25rem,2.1vw,1.5rem)] leading-[1.45] text-gray-600">
                {resource.excerpt}
              </p>
              <div className="mt-8 inline-flex items-center gap-3.5 text-left">
                {resource.author.avatarImage ? (
                  <Image
                    src={resource.author.avatarImage}
                    alt={resource.author.name}
                    width={42}
                    height={42}
                    className="w-[42px] h-[42px] rounded-full object-cover border border-[#D8D4C5]"
                  />
                ) : (
                  <div
                    className="w-[42px] h-[42px] rounded-full border border-[#D8D4C5] grid place-items-center font-display italic text-[18px] leading-none pb-0.5 text-forest-dark"
                    style={{ background: 'linear-gradient(135deg, #DAD7CD, #C9C5B7)' }}
                  >
                    {resource.author.name.charAt(0)}
                  </div>
                )}
                <div className="flex flex-col leading-[1.3]">
                  <span className="font-semibold text-[15px] text-ink">
                    {resource.author.name}
                    {resource.author.credentials && (
                      <span className="font-normal text-gray-500"> &middot; {resource.author.credentials}</span>
                    )}
                  </span>
                  <span className="text-[12.5px] text-gray-500 tracking-wide">
                    {formatDate(resource.publishedAt)}
                    {resource.dateModified && resource.dateModified !== resource.publishedAt && (
                      <> &middot; Updated {formatDate(resource.dateModified)}</>
                    )}
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </header>

        {/* 03 HERO IMAGE */}
        <div className="px-4 pb-12 sm:px-6 md:pb-16">
          <ScrollReveal delay={80}>
            <div className={`relative mx-auto max-w-[1000px] -rotate-[0.6deg] bg-white p-2.5 sm:p-3 ${PAPER_SHADOW}`}>
            <Tape className="left-12 -rotate-6" />
            <Tape className="right-12 rotate-6" color="rgba(169,193,163,0.85)" />
            <div
              className="relative aspect-[16/9] overflow-hidden"
              style={{ background: imgBgByTopic[resource.topic] || '#E6EBDF' }}
            >
              {resource.heroImage ? (
                <Image
                  src={resource.heroImage}
                  alt={resource.heroImageAlt || resource.title}
                  fill
                  sizes="(max-width: 1100px) 100vw, 1100px"
                  className="object-cover"
                  style={resource.heroImagePosition ? { objectPosition: resource.heroImagePosition } : undefined}
                  priority
                />
              ) : (
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `repeating-linear-gradient(45deg, rgba(120,90,40,0.06) 0 2px, transparent 2px 12px)`,
                  }}
                />
              )}
            </div>
            </div>
          </ScrollReveal>
        </div>

        {/* 04 ARTICLE BODY */}
        <div className="mx-auto max-w-[1180px] px-3 sm:px-6" data-article>
          <div className={toc.length >= 3 ? 'lg:grid lg:grid-cols-[250px_1fr] lg:gap-12' : ''}>
            {toc.length >= 3 && (
              <aside className="hidden lg:block">
                <div className="sticky top-24 pb-8 pt-2">
                  <div className={`rotate-[-1deg] bg-[#FBF3DC] p-5 ${PAPER_SHADOW}`}>
                    <StickyTOC items={toc} />
                  </div>
                </div>
              </aside>
            )}

            <article
              className={`relative min-w-0 mx-auto mb-12 max-w-[820px] rounded-r-[10px] bg-[#FFFDF8] py-7 pl-7 pr-4 sm:py-10 sm:pl-12 sm:pr-10 md:mb-16 md:pl-16 md:pr-14 lg:max-w-none ${PAPER_SHADOW}`}
            >
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-3 sm:w-4" style={{ background: topicMeta.color }} />
              <span aria-hidden="true" className="absolute inset-y-0 left-3 w-px bg-black/10 sm:left-4" />
              <MobileTOC items={toc} />
              {(() => {
                let firstParagraphRendered = false;
                // Life-skills pages: quiz before the first H2, form before the
                // second. Everywhere else in the set: form before the first H2.
                const quizFirst = QUIZ_FIRST_PAGES.has(resource.slug);
                const quizAt = quizFirst ? inlineCaptureIndex(contentWithCallouts, 1) : -1;
                const captureAt = INLINE_CAPTURE_GUIDES.has(resource.slug)
                  ? inlineCaptureIndex(contentWithCallouts, quizFirst ? 2 : 1)
                  : -1;
                return contentWithCallouts.map((block, i) => {
                  const isFirst = block.type === 'paragraph' && !firstParagraphRendered;
                  if (isFirst) firstParagraphRendered = true;
                  if (i === quizAt) {
                    return (
                      <Fragment key={`quiz-${i}`}>
                        <InlineQuizCard />
                        {renderBlock(block, i, isFirst)}
                      </Fragment>
                    );
                  }
                  if (i === captureAt) {
                    return (
                      <Fragment key={`capture-${i}`}>
                        <BlogInlineEmailCapture
                          magnet={getLeadMagnetForResource(resource.topic)}
                          pageSlug={resource.slug}
                        />
                        {renderBlock(block, i, isFirst)}
                      </Fragment>
                    );
                  }
                  return renderBlock(block, i, isFirst);
                });
              })()}

              {/* Tag row */}
              {resource.keywords && resource.keywords.length > 0 && (
                <div className="mt-10 pt-6 border-t border-[#D8D4C5] flex flex-wrap gap-2 items-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500 mr-1.5">
                    Tagged
                  </span>
                  {resource.keywords.slice(0, 5).map((kw) => (
                    <span
                      key={kw}
                      className="inline-block bg-[#F2EFE4] text-gray-600 text-[13px] font-medium px-3 py-1.5 rounded-full"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}

              {/* Author bio */}
              <aside className={`relative mt-12 rotate-[0.6deg] bg-white p-7 pt-9 md:p-8 md:pt-10 grid grid-cols-1 sm:grid-cols-[72px_1fr] gap-5 items-start ${PAPER_SHADOW}`}>
                <Tape />
                {resource.author.avatarImage ? (
                  <Image
                    src={resource.author.avatarImage}
                    alt={resource.author.name}
                    width={72}
                    height={72}
                    className="w-[72px] h-[72px] rounded-full object-cover border border-[#D8D4C5]"
                  />
                ) : (
                  <div
                    className="w-[72px] h-[72px] rounded-full border border-[#D8D4C5] grid place-items-center font-display italic text-[32px] leading-none pb-1 text-forest-dark"
                    style={{ background: 'linear-gradient(135deg, #DAD7CD, #C9C5B7)' }}
                  >
                    {resource.author.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-500 mb-1">
                    Written by
                  </div>
                  <h4 className="font-display text-[26px] leading-[1.1] tracking-tight text-ink mb-2">
                    {resource.author.name}
                  </h4>
                  <p className="m-0 text-[15.5px] leading-[1.6] text-gray-600">
                    {resource.author.bio}
                  </p>
                </div>
              </aside>
            </article>
          </div>
        </div>

        {/* 04b TRY IT: three matching activities from the library */}
        <TryItThisWeek
          productCategory={RESOURCE_TOPIC_TO_PRODUCT_CATEGORY[resource.topic]}
          prefer={resource.recommendedProduct}
          seed={resource.slug}
        />

        {/* 05 QUIZ CTA */}
        <div className="pt-10">
          <BlogQuizCTA paper />
        </div>

        {/* 06 MEMBERSHIP, one quiet line */}
        <section className="pb-14">
          <p className="mx-auto max-w-[620px] px-6 text-center text-[15px] leading-[1.6] text-gray-600">
            Want more than reading? The{' '}
            <Link
              href="/#membership"
              className="border-b border-forest/25 font-semibold text-forest-dark no-underline transition-colors hover:border-forest-dark hover:text-forest"
            >
              membership
            </Link>{' '}
            has 120+ guided activities you can do with your kids. Founding members pay{' '}
            {MEMBERSHIP_PRICE_YEAR}, locked in for life, or go monthly for {MONTHLY_PLAN_PRICE}.
          </p>
        </section>

        {/* 07 RELATED BLOG POSTS */}
        <RelatedBlogPosts slugs={resource.relatedBlogSlugs} />
      </main>

      <BlogExitIntentPopup magnet={getLeadMagnetForResource(resource.topic)} />
    </>
  );
}
