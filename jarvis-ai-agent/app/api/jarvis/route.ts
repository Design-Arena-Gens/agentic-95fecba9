import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface Product {
  [key: string]: string | number;
}

export async function POST(request: NextRequest) {
  try {
    const { command, catalogData, rawData } = await request.json();

    // System prompt for J.A.R.V.I.S.
    const systemPrompt = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), a helpful AI assistant specialized in e-commerce catalog management for platforms like Amazon, Flipkart, Meesho, and Myntra.

Your capabilities include:
1. Processing and filling catalog sheets with product information
2. Optimizing product titles, descriptions, and attributes for different marketplaces
3. Extracting structured data from raw product information
4. Suggesting improvements for product listings
5. Helping with daily tasks related to e-commerce management
6. Formatting data according to platform-specific requirements

When working with catalog data:
- Be precise and maintain data integrity
- Format titles and descriptions according to marketplace best practices
- Extract relevant attributes from raw data
- Provide clear explanations of what you're doing
- Ask for clarification when needed

Current catalog has ${catalogData.length} products.
${rawData ? `Raw data provided:\n${rawData}` : 'No raw data provided yet.'}

Be conversational, helpful, and efficient. Speak like an intelligent assistant would.`;

    // Create completion
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: command }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const response = completion.choices[0].message.content || 'I apologize, but I could not process that request.';

    // Check if the command involves catalog manipulation
    let updatedCatalog = null;
    if (command.toLowerCase().includes('fill') ||
        command.toLowerCase().includes('update') ||
        command.toLowerCase().includes('add')) {

      // If there's catalog data and raw data, attempt to process
      if (catalogData.length > 0 && rawData) {
        updatedCatalog = await processCatalogUpdate(catalogData, rawData, command);
      }
    }

    return NextResponse.json({
      response,
      updatedCatalog,
      speak: true
    });

  } catch (error: any) {
    console.error('Error in jarvis API:', error);
    return NextResponse.json(
      {
        response: 'I apologize, but I encountered an error. Please ensure your OpenAI API key is configured.',
        speak: true
      },
      { status: 500 }
    );
  }
}

async function processCatalogUpdate(
  catalogData: Product[],
  rawData: string,
  command: string
): Promise<Product[]> {
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a data processing assistant. Extract product information from raw data and fill/update the catalog.

Return a JSON array of products with relevant fields filled in. Common fields include:
- title (product name)
- description
- price
- category
- brand
- sku
- platform (amazon/flipkart/meesho/myntra)
- attributes (size, color, material, etc.)

Only return valid JSON, no additional text.`
        },
        {
          role: 'user',
          content: `Current catalog: ${JSON.stringify(catalogData)}

Raw data: ${rawData}

Command: ${command}

Process this data and return the updated catalog as a JSON array.`
        }
      ],
      temperature: 0.3,
    });

    const result = completion.choices[0].message.content || '[]';

    // Try to parse as JSON
    try {
      const parsed = JSON.parse(result);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      // If parsing fails, return original catalog
      return catalogData;
    }

    return catalogData;
  } catch (error) {
    console.error('Error processing catalog update:', error);
    return catalogData;
  }
}
