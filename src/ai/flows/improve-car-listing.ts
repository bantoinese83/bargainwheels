'use server';

/**
 * @fileOverview AI-powered listing analyzer to suggest improvements to a car listing.
 *
 * - improveCarListing - A function that handles the car listing improvement process.
 * - ImproveCarListingInput - The input type for the improveCarListing function.
 * - ImproveCarListingOutput - The return type for the improveCarListing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveCarListingInputSchema = z.object({
  make: z.string().describe('The manufacturer of the car (e.g., \'Honda\', \'Ford\').'),
  model: z.string().describe('The specific model of the car (e.g., \'Civic\', \'Focus\').'),
  year: z.number().describe('The manufacturing year of the car.'),
  price: z.number().describe('The selling price of the car, must be under $999.99.'),
  description: z.string().describe('A detailed description of the car\'s condition and features.'),
  imageUrls: z.array(z.string()).describe('An array of URLs to images of the car.'),
  mileage: z.number().describe('The total mileage of the car.'),
  color: z.string().describe('The exterior color of the car.'),
  transmission: z.string().describe('Type of transmission (e.g., \'automatic\', \'manual\').'),
  fuelType: z.string().describe('Type of fuel the car uses (e.g., \'gasoline\', \'electric\').'),
  VIN: z.string().describe('Vehicle Identification Number.'),
});
export type ImproveCarListingInput = z.infer<typeof ImproveCarListingInputSchema>;

const ImproveCarListingOutputSchema = z.object({
  suggestedImprovements: z
    .array(z.string())
    .describe('A list of suggested improvements to the car listing.'),
  revisedDescription: z.string().describe('The revised description of the car listing.'),
});
export type ImproveCarListingOutput = z.infer<typeof ImproveCarListingOutputSchema>;

export async function improveCarListing(input: ImproveCarListingInput): Promise<ImproveCarListingOutput> {
  return improveCarListingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveCarListingPrompt',
  input: {schema: ImproveCarListingInputSchema},
  output: {schema: ImproveCarListingOutputSchema},
  prompt: `You are an expert car salesman, skilled at writing compelling car listings.

  Based on the provided car details, suggest improvements to maximize its appeal to potential buyers. Focus on highlighting key features and addressing potential concerns.

  Car Details:
  Make: {{{make}}}
  Model: {{{model}}}
  Year: {{{year}}}
  Price: {{{price}}}
  Description: {{{description}}}
  Image URLs: {{#each imageUrls}}{{{this}}} {{/each}}
  Mileage: {{{mileage}}}
  Color: {{{color}}}
  Transmission: {{{transmission}}}
  Fuel Type: {{{fuelType}}}
  VIN: {{{VIN}}}

  Instructions:
  1.  Analyze the current description and identify areas for improvement (e.g., clarity, detail, persuasive language).
  2.  Suggest specific improvements to the listing, such as emphasizing specific features, addressing common buyer concerns, or improving the overall presentation.
  3.  Provide a revised car description based on the suggested improvements.

  Output the suggested improvements as a numbered list and the revised description.
  `,
});

const improveCarListingFlow = ai.defineFlow(
  {
    name: 'improveCarListingFlow',
    inputSchema: ImproveCarListingInputSchema,
    outputSchema: ImproveCarListingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
