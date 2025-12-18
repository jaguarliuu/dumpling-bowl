import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { ChatOpenAI } from "https://esm.sh/@langchain/openai@0.0.14";
import { HumanMessage, SystemMessage } from "https://esm.sh/@langchain/core@0.1.26/messages";
import { StringOutputParser } from "https://esm.sh/@langchain/core@0.1.26/output_parsers";
import { RunnableSequence } from "https://esm.sh/@langchain/core@0.1.26/runnables";
import { StructuredOutputParser } from "https://esm.sh/langchain@0.1.13/output_parsers";
import { z } from "https://esm.sh/zod@3.22.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { content } = await req.json();

    if (!content) {
      throw new Error('Content is required');
    }

    const apiKey = Deno.env.get('DEEPSEEK_API_KEY');
    const baseUrl = Deno.env.get('DEEPSEEK_BASE_URL') || 'https://api.deepseek.com/v1';

    if (!apiKey) {
      throw new Error('DeepSeek API Key is missing');
    }

    // Initialize DeepSeek as an OpenAI-compatible chat model
    const chatModel = new ChatOpenAI({
      openAIApiKey: apiKey,
      configuration: {
        baseURL: baseUrl,
      },
      modelName: "deepseek-chat", // Or "deepseek-coder", check DeepSeek docs. Usually "deepseek-chat" for general text.
      temperature: 0.7,
    });

    // Define the output schema
    const parser = StructuredOutputParser.fromZodSchema(
      z.object({
        emotion_summary: z.string().describe("A short, poetic, 1-line summary of the emotion (max 20 chars)"),
        display_content: z.string().describe("The polished, structured version of the user's content"),
      })
    );

    const chain = RunnableSequence.from([
      new SystemMessage(
        `你是一个温暖的冬至饺子铺的主理人。你的任务是接收用户输入的文字（可能是一段心情、祝福或故事），并将其转化为一张精美的“情绪卡片”内容。
        
        请遵循以下原则：
        1. **情绪摘要 (emotion_summary)**：提炼出一句简短、温暖、富有诗意或哲理的标题（15字以内），作为这碗饺子的“味道”。
        2. **展示内容 (display_content)**：对用户的原文进行微调和排版，使其更适合阅读。保留原意，不要虚构事实。如果用户输入很乱，可以适当润色标点和分段；如果用户输入已经很好，则保持原样。
        3. 语气要温暖、治愈、克制。
        
        Output JSON format.`
      ),
      new HumanMessage(content),
      parser,
    ]);

    console.log("Processing content with AI...");
    const result = await chain.invoke({});
    console.log("AI Result:", result);

    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    );

  } catch (error) {
    console.error('Error processing dumpling:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    );
  }
});
