
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { submitLocation } from '@/lib/firebase-actions';
import { GhostIcon } from '@/components/icons/ghost-icon';
import { generateSpookyStory } from '@/ai/flows/generate-spooky-story';
import { InteractiveMap } from '@/components/interactive-map';
import type { Coordinate } from '@/lib/types';
import imageCompression from 'browser-image-compression';

const locationSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  story: z.string().optional(),
  category: z.enum(['ghost', 'haunted-house', 'creature', 'other'], {required_error: "Please select a category"}),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  photo: z.any().optional(),
});

type LocationFormData = z.infer<typeof locationSchema>;

const defaultCoordinates = { lat: -6.2088, lng: 106.8456 }; // Jakarta

export default function SubmitPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [mapCenter, setMapCenter] = useState<Coordinate>(defaultCoordinates);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LocationFormData>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      coordinates: defaultCoordinates,
    },
  });
  
  const watchedCoordinates = watch('coordinates');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setMapCenter(coords);
          setValue('coordinates', coords, { shouldValidate: true, shouldDirty: true });
        },
        () => {
          toast({
            title: 'Could Not Get Location',
            description: 'Defaulting to Jakarta. You can still pick a location manually.',
            variant: 'destructive',
          });
        }
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setValue]);

  const handleCoordChange = (coords: Coordinate) => {
    setValue('coordinates', coords, { shouldValidate: true, shouldDirty: true });
  };
  
  const handleGenerateStory = async () => {
    const locationName = watch('name');
    if (!locationName) {
      toast({
        title: 'Location Name Required',
        description: 'Please enter a location name before generating a story.',
        variant: 'destructive',
      });
      return;
    }
    setIsGeneratingStory(true);
    try {
      const result = await generateSpookyStory({ locationName });
      setValue('story', result.spookyStory);
      toast({
        title: 'Story Generated!',
        description: 'A spooky tale has been woven for your location.',
      });
    } catch (error) {
      console.error('Failed to generate story:', error);
      toast({
        title: 'Generation Failed',
        description: 'Could not generate a story. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingStory(false);
    }
  };


  const onSubmit = async (data: LocationFormData) => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      let photoToSubmit: File | undefined = undefined;

      if (data.photo && data.photo.length > 0) {
        const imageFile = data.photo[0];
        try {
          const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          };
          photoToSubmit = await imageCompression(imageFile, options);
        } catch (error) {
          console.error('Image compression failed:', error);
          toast({
            title: 'Image Processing Failed',
            description: 'Could not process the image. Please try another one.',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
      }

      const submissionData = {
        name: data.name,
        story: data.story,
        category: data.category,
        coordinates: data.coordinates,
        photo: photoToSubmit,
      };

      const result = await submitLocation(submissionData, user);
      
      if (result.success) {
        toast({
          title: 'Submission Successful',
          description: 'Your haunted location is now pending review. Thank you!',
        });
        router.push('/');
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
       toast({
        title: 'Submission Failed',
        description: error.message || 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <GhostIcon className="h-24 w-24 animate-pulse text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-12">
      <Card className="mx-auto max-w-4xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Submit a Haunted Location</CardTitle>
          <CardDescription>
            Share your discovery with the Ghostmapper community. New submissions will be reviewed before appearing on the map.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Location Name</Label>
                  <Input id="name" {...register('name')} />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                   <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="haunted-house">Haunted House</SelectItem>
                          <SelectItem value="ghost">Ghost Sighting</SelectItem>
                          <SelectItem value="creature">Mythical Creature</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <Label htmlFor="story">Spooky Story</Label>
                    <Button type="button" size="sm" variant="outline" onClick={handleGenerateStory} disabled={isGeneratingStory}>
                      {isGeneratingStory ? 'Generating...' : '✨ Auto-generate'}
                    </Button>
                  </div>
                  <Textarea id="story" {...register('story')} rows={8} placeholder="Share the tale of this haunted place..." />
                  <p className="text-xs text-muted-foreground mt-1">Leave blank and auto-generate for an AI-powered spooky story!</p>
                </div>
                
                <div>
                  <Label htmlFor="photo">Photo (Optional)</Label>
                  <Input id="photo" type="file" accept="image/*" {...register('photo')} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Coordinates</Label>
                <div className="h-64 w-full rounded-md border overflow-hidden">
                  <InteractiveMap 
                    isPickerMode={true} 
                    onCoordChange={handleCoordChange} 
                    center={mapCenter}
                    zoom={12}
                    />
                </div>
                <p className="text-xs text-muted-foreground text-center">Click on the map to set coordinates.</p>
                <div className="flex gap-4">
                  <div>
                    <Label htmlFor="lat">Latitude</Label>
                    <Input id="lat" type="number" step="any" value={watchedCoordinates.lat.toFixed(6)} readOnly disabled />
                  </div>
                  <div>
                    <Label htmlFor="lng">Longitude</Label>
                    <Input id="lng" type="number" step="any" value={watchedCoordinates.lng.toFixed(6)} readOnly disabled />
                  </div>
                </div>
                {errors.coordinates && <p className="text-sm text-destructive">Please select coordinates on the map.</p>}
              </div>

            </div>

            <Button type="submit" disabled={isSubmitting || isGeneratingStory} className="w-full md:w-auto">
              {isSubmitting ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
