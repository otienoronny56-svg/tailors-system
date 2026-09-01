import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const HF_API_KEY = Deno.env.get('HUGGINGFACE_API_KEY');
    if (!HF_API_KEY) {
      throw new Error('HUGGINGFACE_API_KEY is not set in environment variables');
    }

    // Expect base64 image and a prompt
    const { imageBase64, prompt } = await req.json();
    if (!imageBase64) {
      throw new Error('imageBase64 is required');
    }

    const modelUrl = "https://api-inference.huggingface.co/models/timbrooks/instruct-pix2pix";
    
    console.log("Calling Hugging Face Inference API...");
    
    // Convert base64 data URI to raw base64 if needed, but instruct-pix2pix might expect raw base64 string
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    
    const response = await fetch(modelUrl, {
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        inputs: base64Data, // Some HF models accept raw base64 here
        parameters: {
          prompt: prompt || "turn the person around to show the back of the garment, same fabric",
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("HF API Error:", errText);
      throw new Error(`HF API failed: ${response.status} - ${errText}`);
    }

    // The response is usually the image binary blob
    const resultBlob = await response.blob();
    const arrayBuffer = await resultBlob.arrayBuffer();
    
    // Convert the result back to base64 so the frontend can preview it easily
    const resultBase64 = btoa(
      new Uint8Array(arrayBuffer)
        .reduce((data, byte) => data + String.fromCharCode(byte), '')
    );
    const dataUri = `data:${resultBlob.type || 'image/jpeg'};base64,${resultBase64}`;

    return new Response(
      JSON.stringify({ success: true, imageUrl: dataUri }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error("Generate Garment Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  }
})
