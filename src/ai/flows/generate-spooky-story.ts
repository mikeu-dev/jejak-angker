// src/ai/flows/generate-spooky-story.ts
'use server';
/**
 * @fileOverview AI agent that generates spooky story.
 *
 * - generateSpookyStory - A function that handles the spooky story generation process.
 * - GenerateSpookyStoryInput - The input type for the generateSpookyStory function.
 * - GenerateSpookyStoryOutput - The return type for the generateSpookyStory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSpookyStoryInputSchema = z.object({
  locationName: z.string().describe('The name of the haunted location.'),
});
export type GenerateSpookyStoryInput = z.infer<typeof GenerateSpookyStoryInputSchema>;

const GenerateSpookyStoryOutputSchema = z.object({
  spookyStory: z.string().describe('A spooky short story about the location.'),
});
export type GenerateSpookyStoryOutput = z.infer<typeof GenerateSpookyStoryOutputSchema>;

export async function generateSpookyStory(input: GenerateSpookyStoryInput): Promise<GenerateSpookyStoryOutput> {
  return generateSpookyStoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSpookyStoryPrompt',
  input: {schema: GenerateSpookyStoryInputSchema},
  output: {schema: GenerateSpookyStoryOutputSchema},
  prompt: `You are a creative writer specializing in spooky short stories.

  Write a spooky short story about the following haunted location:

  Location Name: {{{locationName}}}
  `,
});

const generateSpookyStoryFlow = ai.defineFlow(
  {
    name: 'generateSpookyStoryFlow',
    inputSchema: GenerateSpookyStoryInputSchema,
    outputSchema: GenerateSpookyStoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
