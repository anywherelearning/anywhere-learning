import { getPostBySlug } from '@/lib/blog';
import BlogCard from '@/components/blog/BlogCard';
import ScrollReveal from '@/components/shared/ScrollReveal';
import RelatedPostsCarousel from './RelatedPostsCarousel';

interface RelatedBlogPostsProps {
  slugs: string[];
}

export default function RelatedBlogPosts({ slugs }: RelatedBlogPostsProps) {
  const posts = slugs
    .map((slug) => getPostBySlug(slug))
    .filter(Boolean);

  if (posts.length === 0) return null;

  return (
    <section className="pb-6 md:pb-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ScrollReveal>
          <h2 className="font-display text-2xl sm:text-3xl text-forest mb-2">
            Keep Exploring
          </h2>
          <p className="text-gray-400 text-sm mb-10">
            Dive deeper with these related articles
          </p>
        </ScrollReveal>

        <RelatedPostsCarousel>
          {posts.map((post, i) => (
            <div
              key={post!.slug}
              data-blog-card
              className="snap-start shrink-0 w-[calc(100%-2rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <ScrollReveal delay={i * 80} className="h-full">
                <BlogCard
                  slug={post!.slug}
                  title={post!.title}
                  excerpt={post!.excerpt}
                  hook={post!.hook}
                  category={post!.category}
                  heroImage={post!.heroImage}
                  heroImageAlt={post!.heroImageAlt}
                />
              </ScrollReveal>
            </div>
          ))}
        </RelatedPostsCarousel>
      </div>
    </section>
  );
}
