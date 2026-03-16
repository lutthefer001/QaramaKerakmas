const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateHeadshotRequest {
  imageData: string;
  mimeType: string;
  clothing?: string;
  expression?: string;
  numberOfPeople?: number;
  age?: string;
  quality?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      imageData, 
      mimeType, 
      clothing = 'kastyum', 
      expression = 'tabassum',
      numberOfPeople = 1,
      age = 'original'
    }: GenerateHeadshotRequest = await req.json();

    if (!imageData || !mimeType) {
      return new Response(
        JSON.stringify({ error: 'Rasm ma\'lumotlari yetishmayapti' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('INTEGRATIONS_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'API kaliti sozlanmagan' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build prompt
    const clothingMap: Record<string, string> = {
      'kastyum': 'formal business suit',
      'kofta': 'professional cardigan',
      'oq_kuylak': 'white formal shirt',
      'tunik': 'professional tunic',
      'blazer': 'business blazer',
      'polo': 'polo shirt',
      'sviter': 'professional sweater',
      'klassik': 'classic formal attire'
    };

    const expressionMap: Record<string, string> = {
      'tabassum': 'smiling',
      'jiddiy': 'serious',
      'ishonchli': 'confident',
      'do\'stona': 'friendly',
      'professional': 'professional',
      'xursand': 'happy',
      'tinch': 'calm',
      'energik': 'energetic'
    };

    const ageMap: Record<string, string> = {
      'original': '',
      '18-25': 'age 18-25',
      '26-35': 'age 26-35',
      '36-45': 'age 36-45',
      '46-55': 'age 46-55',
      '56-65': 'age 56-65',
      '65+': 'age 65+'
    };

    const clothingDesc = clothingMap[clothing] || 'formal business attire';
    const expressionDesc = expressionMap[expression] || 'professional';
    const ageDesc = ageMap[age] || '';

    let prompt = `Professional corporate headshot. Person wearing ${clothingDesc}. Expression: ${expressionDesc}. ${ageDesc}. White background. Chest-up portrait. Professional lighting. 3:4 aspect ratio. High quality.`;

    if (numberOfPeople > 1) {
      prompt = `Extract ${numberOfPeople} people. ${prompt}`;
    }

    const geminiResponse = await fetch(
      'https://app-a5vuwf63t341-api-rLobRWZ712b9.gateway.appmedo.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gateway-Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: imageData } }
            ]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 4096,
          }
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      return new Response(
        JSON.stringify({ error: 'Rasm yaratib bo\'lmadi', details: errorText }),
        { status: geminiResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const geminiData = await geminiResponse.json();

    if (!geminiData.candidates || geminiData.candidates.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Natija yaratilmadi' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const generatedImages: Array<{ imageData: string; mimeType: string }> = [];

    for (const candidate of geminiData.candidates) {
      const parts = candidate.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          generatedImages.push({
            imageData: part.inlineData.data,
            mimeType: part.inlineData.mimeType
          });
        }
      }
    }

    if (generatedImages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Rasm ma\'lumotlari topilmadi' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        images: generatedImages,
        count: generatedImages.length,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Serverda xatolik', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
