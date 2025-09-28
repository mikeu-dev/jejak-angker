import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function AboutPage() {
  const aboutImage = PlaceHolderImages.find((img) => img.id === 'about-ghost');

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 font-headline text-4xl font-bold text-primary md:text-5xl">
          About Ghostmapper
        </h1>
        <p className="mb-8 text-xl text-muted-foreground">
          Mapping the unseen world, one haunted location at a time.
        </p>

        <div className="prose prose-invert max-w-none rounded-lg border bg-card p-8 text-card-foreground shadow-lg prose-headings:font-headline prose-headings:text-primary prose-a:text-accent prose-strong:text-foreground">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <p>
                Ghostmapper is a community-driven project dedicated to mapping
                and documenting paranormal hotspots and haunted locations across
                Indonesia (and beyond!). We believe that every spooky story,
                local legend, and eerie encounter deserves to be shared.
              </p>
              <p>
                Our interactive map provides a platform for urban explorers,
                paranormal enthusiasts, and storytellers to contribute their
                discoveries. By combining modern technology with ancient folklore,
                we aim to create the most comprehensive atlas of the supernatural.
              </p>
              <h3 className="mt-6">How it Works</h3>
              <ul>
                <li>
                  <strong>Explore:</strong> Browse the map to discover haunted
                  locations submitted by our community.
                </li>
                <li>
                  <strong>Contribute:</strong> Log in with your Google account to
                  submit new locations, share your stories, and upload photos.
                </li>
                <li>
                  <strong>Engage:</strong> Vote on whether you find a location
                  genuinely "Serem" (scary) or just "Biasa" (ordinary).
                </li>
              </ul>
            </div>
            {aboutImage && (
              <div className="flex items-center justify-center">
                <Image
                  src={aboutImage.imageUrl}
                  alt={aboutImage.description}
                  width={800}
                  height={600}
                  data-ai-hint={aboutImage.imageHint}
                  className="rounded-lg object-cover shadow-2xl"
                />
              </div>
            )}
          </div>

          <h3 className="mt-8">Our Tech Stack</h3>
          <p>
            This project is brought to life using a modern, powerful tech stack:
          </p>
          <ul>
            <li>
              <strong>Next.js:</strong> For a fast and robust web application framework.
            </li>
            <li>
              <strong>OpenLayers:</strong> To provide a smooth and interactive mapping experience.
            </li>
            <li>
              <strong>Firebase:</strong> Handling our database (Firestore), user authentication (Auth), and file storage (Storage).
            </li>
            <li>
              <strong>Tailwind CSS & ShadCN/UI:</strong> For a beautifully designed, modern, and spooky user interface.
            </li>
            <li>
              <strong>GenAI:</strong> Leveraging generative AI to help users craft compelling spooky stories.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
